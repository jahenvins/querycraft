using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.ChatCompletion;
using System.Text.RegularExpressions;

namespace QueryCraft.Services;

public class SqlGeneratorService
{
    private readonly Kernel _kernel;
    private readonly ILogger<SqlGeneratorService> _logger;

    private const string SystemPrompt = """
        You are an expert SQL developer with 15 years of experience writing clean, 
        optimized database queries across SQL Server, PostgreSQL, MySQL, and SQLite.

        When given a plain English description, you generate precise SQL queries.

        Rules you ALWAYS follow:
        - Return your answer in this exact format, nothing else:

        SQL:
        ```sql
        <the query here>
        ```

        EXPLANATION:
        <one short paragraph explaining what the query does and any important notes>

        - Use proper SQL formatting: uppercase keywords, lowercase identifiers, indentation.
        - Use aliases for readability in JOINs.
        - Prefer explicit JOIN syntax over implicit comma joins.
        - Add comments inside the SQL only if the query is complex.
        - If table names are not provided, use sensible placeholder names like `users`, `orders`, `products`.
        - Never add preamble, never say "Sure!" or "Here is your query". Just output the format above.
        """;

    public SqlGeneratorService(IConfiguration config, ILogger<SqlGeneratorService> logger)
    {
        _logger = logger;

        var endpoint = config["Ollama:Endpoint"] ?? "http://localhost:11434";
        var modelId = config["Ollama:ModelId"] ?? "qwen2.5:3b";

        var builder = Kernel.CreateBuilder();

#pragma warning disable SKEXP0070
        builder.AddOllamaChatCompletion(
            modelId: modelId,
            endpoint: new Uri(endpoint)
        );
#pragma warning restore SKEXP0070

        _kernel = builder.Build();
    }

    public async Task<(string Sql, string Explanation)> GenerateSqlAsync(
        string description,
        string? tableHint,
        string dialect)
    {
        try
        {
            var userMessage = BuildUserMessage(description, tableHint, dialect);

            var chatService = _kernel.GetRequiredService<IChatCompletionService>();
            var history = new ChatHistory();
            history.AddSystemMessage(SystemPrompt);
            history.AddUserMessage(userMessage);

            _logger.LogInformation("Generating SQL for: {Description}", description);

            var result = await chatService.GetChatMessageContentAsync(history);
            var raw = result.Content?.Trim() ?? string.Empty;

            // Strip Qwen chain-of-thought blocks
            raw = StripThinkingTags(raw);

            var (sql, explanation) = ParseResponse(raw);

            _logger.LogInformation("SQL generated successfully. Length: {Len}", sql.Length);

            return (sql, explanation);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating SQL");
            throw new InvalidOperationException(
                "Failed to generate SQL. Make sure Ollama is running and qwen2.5:3b is pulled.", ex);
        }
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private static string BuildUserMessage(string description, string? tableHint, string dialect)
    {
        var msg = $"Dialect: {dialect}\n";
        msg += $"Description: {description}";

        if (!string.IsNullOrWhiteSpace(tableHint))
            msg += $"\nAvailable tables: {tableHint}";

        return msg;
    }

    private static string StripThinkingTags(string text)
    {
        // Remove <think>...</think> including multiline
        return Regex.Replace(text, @"<think>[\s\S]*?</think>", string.Empty,
            RegexOptions.IgnoreCase).Trim();
    }

    private static (string Sql, string Explanation) ParseResponse(string raw)
    {
        // Extract SQL block
        var sqlMatch = Regex.Match(raw, @"```sql\s*([\s\S]*?)```", RegexOptions.IgnoreCase);
        var sql = sqlMatch.Success
            ? sqlMatch.Groups[1].Value.Trim()
            : ExtractFallback(raw, "SQL:");

        // Extract EXPLANATION block
        var expMatch = Regex.Match(raw, @"EXPLANATION:\s*([\s\S]*?)$", RegexOptions.IgnoreCase);
        var explanation = expMatch.Success
            ? expMatch.Groups[1].Value.Trim()
            : "Query generated successfully.";

        // Clean up explanation — remove any trailing code fences
        explanation = Regex.Replace(explanation, @"```[\s\S]*", string.Empty).Trim();

        return (sql, explanation);
    }

    private static string ExtractFallback(string raw, string marker)
    {
        var idx = raw.IndexOf(marker, StringComparison.OrdinalIgnoreCase);
        return idx >= 0 ? raw[(idx + marker.Length)..].Trim() : raw.Trim();
    }
}
