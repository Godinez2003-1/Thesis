using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using src.Dtos;
using src.Dtos.Responses;
using src.Helpers.Interfaces;
using src.Utilities;

namespace src.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthenticationController : ControllerBase
    {
        readonly IAuthenticationHelper _authenticationHelper;
        public AuthenticationController(IAuthenticationHelper authenticationHelper)
        {
            _authenticationHelper = authenticationHelper;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            await _authenticationHelper.LoginASync(dto);
            return Ok(ApiResponseDto.Success("Login successful"));
        }
    }
}