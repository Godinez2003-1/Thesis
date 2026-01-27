using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Utilities
{
    public class CookieProvider
    {
        readonly string CookieName = "AuthToken";
        readonly IHttpContextAccessor _httpContextAccessor;
        public CookieProvider(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public void SetTokenCookie(string token, int expiresInHours = 1)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Expires = DateTime.UtcNow.AddHours(expiresInHours)
            };
            _httpContextAccessor.HttpContext?.Response.Cookies.Append(CookieName, token, cookieOptions);
        }

        public string? GetTokenCookie()
        {
            return _httpContextAccessor.HttpContext?.Request.Cookies[CookieName];
        }

        public void RemoveTokenCookie()
        {
            _httpContextAccessor.HttpContext?.Response.Cookies.Delete("jwt");
        }
    }
}