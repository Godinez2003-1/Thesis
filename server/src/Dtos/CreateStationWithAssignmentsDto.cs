using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos
{
    public class CreateStationWithAssignmentsDto
    {
        public string StationName { get; set; } = string.Empty;
        public List<CreateAssignmentDto> Assignments { get; set; } = new();
    }
}