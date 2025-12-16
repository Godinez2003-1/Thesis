using src.Utilities;

var builder = WebApplication.CreateBuilder(args);
{
    // Add services to the container.
    builder.Services.AddCorsPolicy(builder.Configuration)
        .AddSqlServerConnection(builder.Configuration)
        .AddMappingProfile()
        .AddHelpers()
        .AddRepositories();
    builder.Services.AddControllers();
    // Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen();
}
var app = builder.Build();
{
    // Configure the HTTP request pipeline.
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }
    app.UseCors(builder.Configuration["Cors:Policy"]!);
    app.UseExceptionMiddleware();
    app.UseHttpsRedirection();
    app.UseAuthorization();
    app.MapControllers();
    app.Run();
}