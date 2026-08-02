using Microsoft.AspNetCore.Mvc;
using QueryCraft.Models;
using QueryCraft.Services;

namespace QueryCraft.Controllers;

[ApiController]
[Produces("application/json")]
public class SqlController : ControllerBase
{
    private readonly SqlGeneratorService _sqlService;
    private readonly ILogger<SqlController> _logger;

    public SqlController(SqlGeneratorService sqlService, ILogger<SqlController> logger)
    {
        _sqlService = sqlService;
        _logger = logger;
    }

    /// <summary>
    /// Generate a SQL query from a plain English description.
    /// </summary>
    /// <param name="request">Natural language description + optional table hints + dialect.</param>
    /// <returns>Generated SQL query and a brief explanation.</returns>
    [HttpPost("/generate-sql")]
    [ProducesResponseType(typeof(GenerateSqlResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GenerateSql([FromBody] GenerateSqlRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ErrorResponse("Invalid request. Description is required."));

        try
        {
            var (sql, explanation) = await _sqlService.GenerateSqlAsync(
                request.Description,
                request.TableHint,
                request.Dialect
            );

            return Ok(new GenerateSqlResponse(sql, explanation));
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogError(ex, "Service error");
            return StatusCode(500, new ErrorResponse(ex.Message));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error");
            return StatusCode(500, new ErrorResponse("Unexpected error. Please try again."));
        }
    }
}
