using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;
using src.Entities;

namespace src.Repositories.Interfaces
{
    public interface IAuthenticationRepository
    {
        Task<Staff?> GetUserByIdAsync(Guid id);
        Task<Staff?> GetUserByUsername(LoginDto dto);
        Task ChangePasswordAsync(Guid id, string newPassword);
    }
}