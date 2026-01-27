using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.IdentityModel.Tokens;

namespace src.Utilities
{
    public class JWTProvider
    {
        readonly IConfiguration _configuration;
        public JWTProvider(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateJwtToken(string userId, string username, string email, string role)
        {
            var key = _configuration["JWT:Key"] ?? throw new Exception("Key not found");
            var keyBytes = Encoding.UTF8.GetBytes(key);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId), // maps to User.FindFirst(ClaimTypes.NameIdentifier)
                new Claim(ClaimTypes.Name, username),         // maps to User.Identity.Name
                new Claim(ClaimTypes.Email, email),          // maps to User.FindFirst(ClaimTypes.Email)
                new Claim(ClaimTypes.Role, role),            // maps to User.IsInRole(role)
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: "YourIssuer",
                audience: "YourAudience",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: new SigningCredentials(new SymmetricSecurityKey(keyBytes), SecurityAlgorithms.HmacSha256)
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

    }
}