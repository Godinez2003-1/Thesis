using Hangfire;
using src.HangfireJobs;
using src.Utilities;

var builder = WebApplication.CreateBuilder(args);
{
    // Add services to the container.
    builder.Services.AddCorsPolicy(builder.Configuration)
        .AddSqlServerConnection(builder.Configuration)
        .AddHangfireService(builder.Configuration)
        .AddMappingProfile()
        .AddHelpers()
        .AddRepositories()
        .JwtConfiguration(builder.Configuration)
        .AddSingletonServices(builder.Configuration)
        .ConfigureEmailSettings(builder.Configuration)
        .AddHttpContextAccessor();
    builder.Services.AddControllers();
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
    app.UseAuthentication();
    app.UseAuthorization();
    app.UseHangfireDashboard("/hangfire");
    RecurringJob.AddOrUpdate<RestDayJob>(
        recurringJobId: "restDayJob", job => job.Execute(), Cron.Monthly()
    );
    RecurringJob.AddOrUpdate<ScheduleJob>(
        recurringJobId: "scheduleJob", job => job.Execute(), Cron.Weekly()
    );

    app.MapControllers();
    app.Run();
}