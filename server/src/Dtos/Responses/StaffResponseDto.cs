using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Enums;

namespace src.Dtos.Responses
{
    public class StaffResponseDto
    {
        public Guid StaffId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public Status Status { get; set; }
        public Role Role { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}