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
    //var recurringJobManager = app.Services.GetRequiredService<IRecurringJobManager>();

    app.UseHangfireDashboard("/hangfire");
    RecurringJob.AddOrUpdate<RestDayJob>(
        "restDayJob",
        job => job.Execute(),
        "0 15 * * 5" // Friday 15:00 UTC = Friday 11:00 PM PH (UTC+8)
    );

    RecurringJob.AddOrUpdate<ScheduleJob>(
        "scheduleJob",
        job => job.Execute(),
        "0 16 * * 5" // Friday 16:00 UTC = Saturday 12:00 AM PH (UTC+8)
    );


    app.MapControllers();
    app.Run();
}