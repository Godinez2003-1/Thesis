using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos
{
    public class EditStationWithAssignmentsDto
    {
        public string StationName { get; set; } = string.Empty;
        public List<EditAssignmentDto>? Assignments { get; set; }
    }
}