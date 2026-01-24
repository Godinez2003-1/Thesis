using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using src.Entities;

namespace src.Entities
{
    public class Schedule
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public Guid ScheduleId { get; set; }
        public DateTime Date { get; set; }
        public List<ScheduleDetail> ScheduleDetails { get; set; } = new List<ScheduleDetail>();
    }

}