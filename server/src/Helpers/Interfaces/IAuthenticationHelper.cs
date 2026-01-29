using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Dtos.Responses;

namespace src.Helpers.Interfaces
{
    public interface IAuthenticationHelper
    {
        Task LoginASync(LoginDto dto);
        Task GetAuthenticatedUserAsync();
        void Logout();
        Task ChangePasswordAsync(Guid id, ChangePasswordDto dto);
    }
}