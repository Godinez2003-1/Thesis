using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace src.Migrations
{
    /// <inheritdoc />
    public partial class scheduleEntityUpdate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Stations_StationName",
                table: "Stations");

            migrationBuilder.DropIndex(
                name: "IX_Staffs_Email",
                table: "Staffs");

            migrationBuilder.DropIndex(
                name: "IX_Assignments_Position",
                table: "Assignments");

            migrationBuilder.DropColumn(
                name: "BreakEnd",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "BreakStart",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "FullName",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "Position",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "ShiftName",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "SideDuty",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "StationName",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "TimeIn",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "TimeOut",
                table: "ScheduleDetails");

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Stations",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "Status",
                table: "StaffStations",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Staffs",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Shifts",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "StaffId",
                table: "ScheduleDetails",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AddColumn<Guid>(
                name: "ShiftId",
                table: "ScheduleDetails",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "StationId",
                table: "ScheduleDetails",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "TaskId",
                table: "ScheduleDetails",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "Assignments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Stations_StationName",
                table: "Stations",
                column: "StationName",
                unique: true,
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Staffs_Email",
                table: "Staffs",
                column: "Email",
                unique: true,
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleDetails_ShiftId",
                table: "ScheduleDetails",
                column: "ShiftId");

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleDetails_StaffId",
                table: "ScheduleDetails",
                column: "StaffId");

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleDetails_StationId",
                table: "ScheduleDetails",
                column: "StationId");

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleDetails_TaskId",
                table: "ScheduleDetails",
                column: "TaskId");

            migrationBuilder.CreateIndex(
                name: "IX_Assignments_Position",
                table: "Assignments",
                column: "Position",
                unique: true,
                filter: "[DeletedAt] IS NULL");

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleDetails_Assignments_TaskId",
                table: "ScheduleDetails",
                column: "TaskId",
                principalTable: "Assignments",
                principalColumn: "AssignmentId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleDetails_Shifts_ShiftId",
                table: "ScheduleDetails",
                column: "ShiftId",
                principalTable: "Shifts",
                principalColumn: "ShiftId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleDetails_Staffs_StaffId",
                table: "ScheduleDetails",
                column: "StaffId",
                principalTable: "Staffs",
                principalColumn: "StaffId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleDetails_Stations_StationId",
                table: "ScheduleDetails",
                column: "StationId",
                principalTable: "Stations",
                principalColumn: "StationId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleDetails_Assignments_TaskId",
                table: "ScheduleDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleDetails_Shifts_ShiftId",
                table: "ScheduleDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleDetails_Staffs_StaffId",
                table: "ScheduleDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleDetails_Stations_StationId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_Stations_StationName",
                table: "Stations");

            migrationBuilder.DropIndex(
                name: "IX_Staffs_Email",
                table: "Staffs");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleDetails_ShiftId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleDetails_StaffId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleDetails_StationId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleDetails_TaskId",
                table: "ScheduleDetails");

            migrationBuilder.DropIndex(
                name: "IX_Assignments_Position",
                table: "Assignments");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Stations");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "StaffStations");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Staffs");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Shifts");

            migrationBuilder.DropColumn(
                name: "ShiftId",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "StationId",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "TaskId",
                table: "ScheduleDetails");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "Assignments");

            migrationBuilder.AlterColumn<Guid>(
                name: "StaffId",
                table: "ScheduleDetails",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.AddColumn<TimeSpan>(
                name: "BreakEnd",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.AddColumn<TimeSpan>(
                name: "BreakStart",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.AddColumn<string>(
                name: "FullName",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Position",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ShiftName",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "SideDuty",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "StationName",
                table: "ScheduleDetails",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<TimeSpan>(
                name: "TimeIn",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.AddColumn<TimeSpan>(
                name: "TimeOut",
                table: "ScheduleDetails",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.CreateIndex(
                name: "IX_Stations_StationName",
                table: "Stations",
                column: "StationName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Staffs_Email",
                table: "Staffs",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Assignments_Position",
                table: "Assignments",
                column: "Position",
                unique: true);
        }
    }
}
