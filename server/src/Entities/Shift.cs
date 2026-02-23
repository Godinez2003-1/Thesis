using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace src.Entities
{
    public class Shift
    {
        [Key]
        public Guid ShiftId { get; set; }

        [Required]
        public string ShiftName { get; set; } = string.Empty;

        [Column(TypeName = "time")]
        public TimeOnly TimeIn { get; set; }

        [Column(TypeName = "time")]
        public TimeOnly TimeOut { get; set; }

        [Column(TypeName = "time")]
        public TimeOnly BreakStart { get; set; }

        [Column(TypeName = "time")]
        public TimeOnly BreakEnd { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? DeletedAt { get; set; }
    }
}
