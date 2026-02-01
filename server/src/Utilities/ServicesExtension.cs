using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Hangfire;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Helpers;
using src.Helpers.Interfaces;
using src.Repositories;
using src.Repositories.Interfaces;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using src.Entities;
using src.Dtos;
using src.Services.Interfaces;
using src.Services;

namespace src.Utilities
{
    public static class ServicesExtension
    {
        public static IServiceCollection AddCorsPolicy(this IServiceCollection services, IConfiguration configuration)
        {
            var (policy, origin) = (
                configuration["Cors:Policy"] ?? throw new Exception("Policy not found"),
                configuration["Cors:Origin"] ?? throw new Exception("Origin not found")
            );
            services.AddCors(option =>
            {
                option.AddPolicy(policy, policy =>
                {
                    policy.WithOrigins(origin)
                        .AllowAnyHeader()
                        .AllowAnyMethod()
                        .AllowCredentials();
                });
            });
            return services;
        }

        public static IServiceCollection AddSqlServerConnection(this IServiceCollection services, IConfiguration configuration)
        {
            var connectionString = configuration["ConnectionStrings:DefaultConnection"] ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

            services.AddDbContext<OptiSchedDbContext>(options => options.UseSqlServer(connectionString));
            return services;
        }

        public static IServiceCollection AddMappingProfile(this IServiceCollection services)
        {
            services.AddAutoMapper(typeof(MappingProfile));
            return services;
        }

        public static IServiceCollection AddRepositories(this IServiceCollection services)
        {
            services.AddScoped<IStaffRepository, StaffRepository>()
                .AddScoped<IShiftRepository, ShiftRepository>()
                .AddScoped<IStationRepository, StationRepository>()
                .AddScoped<IAssignmentRepository, AssignmentRepository>()
                .AddScoped<IScheduleRepository, ScheduleRepository>()
                .AddScoped<IAuthenticationRepository, AuthenticationRepository>();
            return services;
        }

        public static IServiceCollection AddHelpers(this IServiceCollection services)
        {
            services.AddScoped<IStaffHelper, StaffHelper>()
                .AddScoped<IShiftHelper, ShiftHelper>()
                .AddScoped<IStationHelper, StationHelper>()
                .AddScoped<IAssignmentHelper, AssignmentHelper>()
                .AddScoped<IScheduleHelper, ScheduleHelper>()
                .AddScoped<IAuthenticationHelper, AuthenticationHelper>();
            return services;
        }

        public static IServiceCollection AddHangfireService(this IServiceCollection services, IConfiguration configuration)
        {
            var connectionString = "Server=LAPTOP-UO5AT831\\SQLEXPRESS;Database=HangfireDb;Trusted_Connection=True;TrustServerCertificate=True;";
            services.AddHangfire(configuration => configuration.UseSqlServerStorage(connectionString));

            services.AddHangfireServer();
            return services;
        }

        public static IServiceCollection JwtConfiguration(this IServiceCollection services, IConfiguration configuration)
        {
            var key = configuration["JWT:Key"] ?? throw new Exception("Key not found");
            var keyBytes = Encoding.UTF8.GetBytes(key);

            services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(keyBytes),

                    NameClaimType = ClaimTypes.Name,
                    RoleClaimType = ClaimTypes.Role
                };


                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        if (context.Request.Cookies.ContainsKey("AuthToken")) // MUST match the cookie name
                        {
                            context.Token = context.Request.Cookies["AuthToken"];
                        }
                        return Task.CompletedTask;
                    }
                };
            });

            return services;
        }


        public static IServiceCollection AddSingletonServices(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddSingleton<JWTProvider>();
            services.AddSingleton<CookieProvider>();
            services.AddSingleton<IEmailService>(sp =>
            {
                var emailSettings = configuration.GetSection("EmailSettings").Get<EmailSettings>() ?? throw new Exception("EmailSettings not found");
                return new EmailService(emailSettings);
            });
            return services;
        }

        public static IServiceCollection ConfigureEmailSettings(this IServiceCollection services, IConfiguration configuration)
        {
            services.Configure<EmailSettings>(configuration.GetSection("EmailSettings"));
            return services;
        }

    }
}