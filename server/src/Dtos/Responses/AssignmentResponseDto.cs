using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos.Responses
{
    public class AssignmentResponseDto
    {
        public Guid AssignmentId { get; set; }
        public string Position { get; set; } = string.Empty;
        public string SideDuty { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}