export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  /** Portrait path under public/images/team/ once supplied by the owners */
  photo?: string;
  photoAlt?: string;
}

/**
 * SALTY WAVES TEAM — owner-confirmed names, roles, and display order.
 * Portrait photos will be added once uploaded.
 */
export const teamMembers: TeamMember[] = [
  {
    id: "achi",
    name: "Achi",
    role: "Founder & Owner",
    bio: "Co-founder of Salty Waves Weligama, looking after our board fleet, daily bay conditions and friendly guest experience on the sand.",
  },
  {
    id: "tharushi",
    name: "Tharushi",
    role: "Founder & Owner",
    bio: "Co-founder of Salty Waves Weligama, welcoming travellers on Beach Road and making sure every rental, lesson and multi-day package runs smoothly.",
  },
  {
    id: "sanji",
    name: "Sanji",
    role: "Crew Member",
    bio: "Keeps the rack waxed, rinsed and ready, helps surfers pick the right board size and gets sun beds and beach gear set up for guests.",
  },
  {
    id: "dila",
    name: "Dila",
    role: "Surf Instructor",
    bio: "Leads our beginner, group, intermediate and private 1-to-1 surf lessons in Weligama Bay — from safe sand pop-ups to catching clean green waves.",
  },
];
