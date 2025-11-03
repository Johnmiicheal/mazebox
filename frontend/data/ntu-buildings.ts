/**
 * NTU Buildings Database
 * For autocomplete suggestions
 */

export interface NTUBuilding {
  id: string;
  name: string;
  campus: string;
  searchTerms: string[];
}

export const NTU_BUILDINGS: NTUBuilding[] = [
  // City Campus
  { id: "ARK", name: "Arkwright", campus: "City", searchTerms: ["ark", "arkwright"] },
  { id: "BEL", name: "Belgrave Centre (Chaucer Street)", campus: "City", searchTerms: ["bel", "belgrave", "chaucer street"] },
  { id: "BELPG", name: "Belgrave PG Centre (Talbot Street)", campus: "City", searchTerms: ["belpg", "belgrave pg", "talbot"] },
  { id: "BON", name: "Bonington", campus: "City", searchTerms: ["bon", "bonington"] },
  { id: "CFX", name: "cX esports", campus: "City", searchTerms: ["cfx", "cx", "esports"] },
  { id: "CHR", name: "Chaucer", campus: "City", searchTerms: ["chr", "chaucer"] },
  { id: "CMH", name: "Metronome", campus: "City", searchTerms: ["cmh", "metronome"] },
  { id: "DDA", name: "Design and Digital Arts Building", campus: "City", searchTerms: ["dda", "design", "digital arts"] },
  { id: "DIC", name: "Djanogly", campus: "City", searchTerms: ["dic", "djanogly"] },
  { id: "DMH", name: "Digital Media Hub", campus: "City", searchTerms: ["dmh", "digital media", "media hub"] },
  { id: "DRY", name: "Dryden Centre", campus: "City", searchTerms: ["dry", "dryden"] },
  { id: "GTL", name: "Goldsmith Teaching and Learning Building", campus: "City", searchTerms: ["gtl", "goldsmith"] },
  { id: "LDY", name: "Sir Harry and Lady Djanogly Lecture Theatre", campus: "City", searchTerms: ["ldy", "lecture theatre", "djanogly"] },
  { id: "MAU", name: "Maudslay", campus: "City", searchTerms: ["mau", "maudslay"] },
  { id: "NEW", name: "Newton", campus: "City", searchTerms: ["new", "newton"] },
  { id: "SP2", name: "Space2", campus: "City", searchTerms: ["sp2", "space2", "space 2"] },
  { id: "WAV", name: "Waverley", campus: "City", searchTerms: ["wav", "waverley"] },
  
  // Clifton Campus
  { id: "ABK", name: "Ada Byron King", campus: "Clifton", searchTerms: ["abk", "ada", "byron", "king"] },
  { id: "CEL", name: "Centre for Effective Learning in Science", campus: "Clifton", searchTerms: ["cel", "science"] },
  { id: "CST", name: "Crime Scene Training Facility (SMH)", campus: "Clifton", searchTerms: ["cst", "crime scene", "smh"] },
  { id: "CTL", name: "Teaching and Learning Building", campus: "Clifton", searchTerms: ["ctl", "teaching", "learning"] },
  { id: "ERD", name: "Erasmus Darwin", campus: "Clifton", searchTerms: ["erd", "erasmus", "darwin"] },
  { id: "HEA", name: "Health and Allied Professions Centre", campus: "Clifton", searchTerms: ["hea", "health"] },
  { id: "JOC", name: "John Clare Lecture Theatre", campus: "Clifton", searchTerms: ["joc", "john clare"] },
  { id: "MAE", name: "Mary Ann Evans", campus: "Clifton", searchTerms: ["mae", "mary ann", "evans"] },
  { id: "NHB", name: "New Hall Block", campus: "Clifton", searchTerms: ["nhb", "new hall"] },
  { id: "PAV", name: "Pavilion", campus: "Clifton", searchTerms: ["pav", "pavilion"] },
  
  // Brackenhurst Campus
  { id: "APL", name: "Workshops Annex", campus: "Brackenhurst", searchTerms: ["apl", "workshops", "annex"] },
  { id: "AUA", name: "Animal Unit Annexe", campus: "Brackenhurst", searchTerms: ["aua", "animal unit"] },
  { id: "AUC", name: "Animal Unit Classroom", campus: "Brackenhurst", searchTerms: ["auc", "animal classroom"] },
  { id: "BRM", name: "Bramley", campus: "Brackenhurst", searchTerms: ["brm", "bramley"] },
  { id: "HFW", name: "Skills Hub", campus: "Brackenhurst", searchTerms: ["hfw", "skills hub"] },
  { id: "ORC", name: "The Orchard", campus: "Brackenhurst", searchTerms: ["orc", "orchard"] },
  
  // London Campus
  { id: "CFL", name: "Confetti London", campus: "London", searchTerms: ["cfl", "confetti"] },
  
  // Mansfield Campus
  { id: "MLB", name: "Mansfield Library", campus: "Mansfield", searchTerms: ["mlb", "mansfield", "library"] },
  { id: "MUC", name: "NTU University Centre", campus: "Mansfield", searchTerms: ["muc", "university centre"] },
  { id: "TLC", name: "Teaching and Learning Centre", campus: "Mansfield", searchTerms: ["tlc", "teaching centre"] },
];

/**
 * Search buildings by query
 */
export function searchBuildings(query: string, limit: number = 5): NTUBuilding[] {
  if (!query || query.trim().length === 0) return [];
  
  const searchTerm = query.toLowerCase().trim();
  
  return NTU_BUILDINGS
    .filter(building => {
      // Match against ID, name, or search terms
      return (
        building.id.toLowerCase().includes(searchTerm) ||
        building.name.toLowerCase().includes(searchTerm) ||
        building.searchTerms.some(term => term.includes(searchTerm))
      );
    })
    .slice(0, limit);
}

