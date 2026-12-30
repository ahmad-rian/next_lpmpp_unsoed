import { NextResponse } from "next/server";
import { countRanks } from "@/lib/accreditation-ranks";
import { prisma } from "@/lib/prisma";

// GET - Get accreditation statistics for chart
export async function GET() {
  try {
    const accreditations = await prisma.studyProgramAccreditation.findMany({
      where: { isActive: true },
      select: { rank: true },
    });

    return NextResponse.json(countRanks(accreditations));
  } catch (error) {
    console.error("Error fetching accreditation stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch accreditation statistics" },
      { status: 500 }
    );
  }
}
