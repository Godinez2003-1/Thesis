using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Threading.Tasks;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore.SqlServer.Storage.Internal;

namespace src.Middlewares
{
    public class ExceptionMiddleware
    {
        readonly ILogger<ExceptionMiddleware> _logger;
        readonly RequestDelegate _next;
        public ExceptionMiddleware(ILogger<ExceptionMiddleware> logger, RequestDelegate next)
        {
            _logger = logger;
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (System.Exception exception)
            {
                _logger.LogError(exception.Message);
                await HandleExceptionAsync(context, exception);
            }
        }

        private async Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            var (statusCode, message, source) = exception switch
            {
                ArgumentException ex => ((int)HttpStatusCode.BadRequest, ex.Message, ex.StackTrace),
                KeyNotFoundException ex => ((int)HttpStatusCode.NotFound, ex.Message, ex.StackTrace),
                SqlException ex => ((int)HttpStatusCode.InternalServerError, ex.Message, ex.StackTrace),
                _ => ((int)HttpStatusCode.InternalServerError, exception.Message, exception.StackTrace)
            };

            var errorResponse = new
            {
                statusCode,
                message,
                source
            };

            context.Response.StatusCode = statusCode;
            await context.Response.WriteAsJsonAsync(errorResponse);
        }
    }
}