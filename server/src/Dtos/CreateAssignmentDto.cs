using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos
{
    public class CreateAssignmentDto
    {
        public string Position { get; set; } = string.Empty;
        public string SideDuty { get; set; } = string.Empty;
    }
}