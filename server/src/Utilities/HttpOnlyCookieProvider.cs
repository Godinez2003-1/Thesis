using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Utilities
{
    public class HttpOnlyCookieProvider
    {
        readonly IHttpContextAccessor _httpContextAccessor;
        public HttpOnlyCookieProvider(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public void SetTokenCookie(string token, int expiresInHours = 1)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.Strict,
                Expires = DateTime.UtcNow.AddHours(expiresInHours)
            };
            _httpContextAccessor.HttpContext?.Response.Cookies.Append("AuthToken", token, cookieOptions);
        }

        public void RemoveTokenCookie()
        {
            _httpContextAccessor.HttpContext?.Response.Cookies.Delete("jwt");
        }
    }
}