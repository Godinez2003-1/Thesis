using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Enums;

namespace src.Dtos.Responses
{
    public class EditStaffWithStationDto
    {
        public string? FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string? LastName { get; set; }
        public string? Email { get; set; }
        public List<Guid>? StationIds { get; set; }
        public Status? Status { get; set; }
        public Role? Role { get; set; }
    }
}