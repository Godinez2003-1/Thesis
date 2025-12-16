using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Middlewares;

namespace src.Utilities
{
    public static class MiddlewaresExtension
    {
        public static IApplicationBuilder UseExceptionMiddleware(this IApplicationBuilder builder)
        {
            builder.UseMiddleware<ExceptionMiddleware>();
            return builder;
        }
    }
}