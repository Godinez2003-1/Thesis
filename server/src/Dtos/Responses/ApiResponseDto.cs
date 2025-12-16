using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos.Responses
{
    public class ApiResponseDto
    {
        public static object Success(string message, object? data = null)
        {
            return new
            {
                success = true,
                message,
                data
            };
        }
    }
}