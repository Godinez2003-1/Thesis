using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Dtos;
using src.Entities;
using src.Enums;
using src.Repositories.Interfaces;

namespace src.Repositories
{
    public class AuthenticationRepository : BaseRepository, IAuthenticationRepository
    {
        public AuthenticationRepository(OptiSchedDbContext context) : base(context)
        {

        }

        public async Task ChangePasswordAsync(Guid id, string hashedPassword)
        {
            var staff = await _context.Staffs.FindAsync(id) ?? throw new KeyNotFoundException("Staff not found");

            staff.Password = hashedPassword;
            await _context.SaveChangesAsync();
        }

        public Task<Staff?> GetUserByIdAsync(Guid id)
        {
            return _context.Staffs.FirstOrDefaultAsync(s => s.StaffId == id);
        }

        public async Task<Staff?> GetUserByUsername(LoginDto dto)
        {
            var staff = await _context.Staffs.FirstOrDefaultAsync(s => s.Username == dto.Username);

            if (staff == null) return null;
            return staff;
        }
    }
}