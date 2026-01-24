using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos
{
    public class EditScheduleDto
    {
        public Guid StaffStationId { get; set; }
        public Guid ShiftId { get; set; }
        public Guid AssignmentId { get; set; }
    }
}