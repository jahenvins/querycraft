using QueryCraft.Services;
Environment.SetEnvironmentVariable("DOTNET_USE_POLLING_FILE_WATCHER", "false");
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(o =>
{
    o.SwaggerDoc("v1", new()
    {
        Title = "QueryCraft",
        Version = "v1",
        Description = "AI SQL Generator — ASP.NET Core 8 + Semantic Kernel + Ollama (qwen2.5:3b)"
    });
});

builder.Services.AddSingleton<SqlGeneratorService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowNetlify", policy =>
    {
        policy.WithOrigins("https://query-craft.netlify.app")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowNetlify");
app.UseSwagger();
app.UseSwaggerUI(o =>
{
    o.SwaggerEndpoint("/swagger/v1/swagger.json", "QueryCraft v1");
    o.RoutePrefix = "swagger";
});

app.UseAuthorization();
app.MapControllers();
app.Run();
