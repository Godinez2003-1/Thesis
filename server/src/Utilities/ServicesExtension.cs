using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Helpers;
using src.Helpers.Interfaces;
using src.Repositories;
using src.Repositories.Interfaces;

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
                        .AllowAnyMethod();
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
                .AddScoped<IAssignmentRepository, AssignmentRepository>();
            return services;
        }

        public static IServiceCollection AddHelpers(this IServiceCollection services)
        {
            services.AddScoped<IStaffHelper, StaffHelper>()
                .AddScoped<IShiftHelper, ShiftHelper>()
                .AddScoped<IStationHelper, StationHelper>()
                .AddScoped<IAssignmentHelper, AssignmentHelper>();
            return services;
        }
    }
}