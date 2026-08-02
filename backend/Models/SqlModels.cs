using System.ComponentModel.DataAnnotations;

namespace QueryCraft.Models;

public class GenerateSqlRequest
{
    [Required]
    [MinLength(5, ErrorMessage = "Description must be at least 5 characters.")]
    public string Description { get; set; } = string.Empty;

    /// <summary>
    /// Optional: comma-separated table names to give the AI schema context.
    /// Example: "users, orders, products"
    /// </summary>
    public string? TableHint { get; set; }

    /// <summary>
    /// Target SQL dialect. Defaults to generic SQL.
    /// Options: "SQL Server", "PostgreSQL", "MySQL", "SQLite"
    /// </summary>
    public string Dialect { get; set; } = "SQL Server";
}

public record GenerateSqlResponse(string Sql, string Explanation);
public record ErrorResponse(string Error);
