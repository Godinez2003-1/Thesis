using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Enums;

namespace src.Dtos
{
    public class CreateStaffWithStationDto
    {
        public string FirstName { get; set; } = string.Empty;
        public string? MiddleName { get; set; }
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public List<Guid> StationIds { get; set; } = new();
        public Status Status { get; set; }
        public Role Role { get; set; }
    }
}