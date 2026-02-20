using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace src.Migrations
{
    /// <inheritdoc />
    public partial class addedrestday1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RestDay_Staffs_StaffId",
                table: "RestDay");

            migrationBuilder.DropTable(
                name: "Tests");

            migrationBuilder.DropPrimaryKey(
                name: "PK_RestDay",
                table: "RestDay");

            migrationBuilder.RenameTable(
                name: "RestDay",
                newName: "RestDays");

            migrationBuilder.RenameIndex(
                name: "IX_RestDay_StaffId",
                table: "RestDays",
                newName: "IX_RestDays_StaffId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_RestDays",
                table: "RestDays",
                column: "RestDayId");

            migrationBuilder.AddForeignKey(
                name: "FK_RestDays_Staffs_StaffId",
                table: "RestDays",
                column: "StaffId",
                principalTable: "Staffs",
                principalColumn: "StaffId",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RestDays_Staffs_StaffId",
                table: "RestDays");

            migrationBuilder.DropPrimaryKey(
                name: "PK_RestDays",
                table: "RestDays");

            migrationBuilder.RenameTable(
                name: "RestDays",
                newName: "RestDay");

            migrationBuilder.RenameIndex(
                name: "IX_RestDays_StaffId",
                table: "RestDay",
                newName: "IX_RestDay_StaffId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_RestDay",
                table: "RestDay",
                column: "RestDayId");

            migrationBuilder.CreateTable(
                name: "Tests",
                columns: table => new
                {
                    TestId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tests", x => x.TestId);
                });

            migrationBuilder.AddForeignKey(
                name: "FK_RestDay_Staffs_StaffId",
                table: "RestDay",
                column: "StaffId",
                principalTable: "Staffs",
                principalColumn: "StaffId",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
