import { ResourceType } from "./parser";

/**
 * Seed data: 12 real, currently operating San Francisco community resources.
 *
 * Sources (credited in docs):
 *  - org websites / public directories for St. Anthony's, GLIDE, Project Open
 *    Hand, Martin de Porres, St. Vincent de Paul SF, SF-Marin Food Bank,
 *    Excelsior Community Food Pantry (Mission Bay Community Church),
 *    The Free Farm Stand, Hamilton Families, Compass Family Services,
 *    SF Community Health Center, Dr. George W. Davis Senior Center (BVHP).
 * Coordinates are approximate (neighborhood-level) for the demo map.
 *
 * Provider phones use the 555-01xx fictional range so nothing can accidentally
 * text a real person. In production these would be real registered numbers.
 */

export interface SeedResource {
  name: string;
  slug: string;
  type: ResourceType;
  address: string;
  neighborhood: string;
  lat: number;
  lng: number;
  phone: string;
  hours: string;
  notes?: string;
  website?: string;
  keywords: string[];
}

export const SEED_RESOURCES: SeedResource[] = [
  {
    name: "St. Anthony's Dining Room",
    slug: "st-anthonys-dining-room",
    type: "meals",
    address: "150 Golden Gate Ave, San Francisco, CA 94102",
    neighborhood: "Tenderloin",
    lat: 37.7829,
    lng: -122.4116,
    phone: "(415) 241-2600",
    hours: "Daily lunch 10:00 AM - 1:30 PM",
    notes: "Walk-in hot meals, no referral needed.",
    website: "https://www.stanthonysf.org",
    keywords: ["ANTHONY", "ANTHONYS", "DINING"],
  },
  {
    name: "GLIDE Daily Free Meals",
    slug: "glide-daily-free-meals",
    type: "meals",
    address: "330 Ellis St, San Francisco, CA 94102",
    neighborhood: "Tenderloin",
    lat: 37.7852,
    lng: -122.4086,
    phone: "(415) 674-6000",
    hours: "Breakfast 7:30-9 AM / Lunch 11:30 AM-1 PM / Dinner 4-5 PM",
    notes: "Three hot meals daily, all welcome.",
    website: "https://glide.org",
    keywords: ["GLIDE", "GLIDES"],
  },
  {
    name: "Project Open Hand",
    slug: "project-open-hand",
    type: "pantry",
    address: "730 Polk St, San Francisco, CA 94109",
    neighborhood: "Tenderloin",
    lat: 37.7844,
    lng: -122.4192,
    phone: "(415) 447-2300",
    hours: "Tue 9 AM-4 PM, Wed-Fri 11 AM-4 PM",
    notes: "Groceries and medically tailored meals by enrollment.",
    website: "https://www.openhand.org",
    keywords: ["OPEN HAND", "OPENHAND", "OHS"],
  },
  {
    name: "Martin de Porres House of Hospitality",
    slug: "martin-de-porres",
    type: "meals",
    address: "225 Potrero Ave, San Francisco, CA 94103",
    neighborhood: "Potrero Hill",
    lat: 37.7645,
    lng: -122.4083,
    phone: "(415) 552-0240",
    hours: "Mon-Sat 12-2 PM (closed Sun)",
    notes: "Community lunch, dignity first.",
    website: "https://www.martindeporres.org",
    keywords: ["MARTIN", "PORRES", "MDP"],
  },
  {
    name: "St. Vincent de Paul MSC South Shelter",
    slug: "svdp-msc-south-shelter",
    type: "shelter",
    address: "525 5th St, San Francisco, CA 94107",
    neighborhood: "SoMa",
    lat: 37.7796,
    lng: -122.4016,
    phone: "(415) 597-7960",
    hours: "Open 24/7",
    notes: "Adult shelter, same-day intake as space allows.",
    website: "https://www.svdp-sf.org",
    keywords: ["VINCENT", "MSC", "SOUTH SHELTER", "SVDP"],
  },
  {
    name: "SF-Marin Food Bank (Shop Floor)",
    slug: "sf-marin-food-bank",
    type: "pantry",
    address: "900 Pennsylvania Ave, San Francisco, CA 94107",
    neighborhood: "Dogpatch",
    lat: 37.7575,
    lng: -122.393,
    phone: "(415) 282-1900",
    hours: "Shop floor 11 AM-3 PM, Mon-Fri",
    notes: "Neighbor choice pantry; check website for eligibility.",
    website: "https://www.sfmfoodbank.org",
    keywords: ["SF MARIN", "MARIN", "FOOD BANK"],
  },
  {
    name: "Excelsior Community Food Pantry",
    slug: "excelsior-community-food-pantry",
    type: "pantry",
    address: "302 Silver Ave, San Francisco, CA 94112",
    neighborhood: "Excelsior",
    lat: 37.7192,
    lng: -122.4125,
    phone: "(415) 787-4751",
    hours: "Sat 10 AM-12:30 PM",
    notes: "Bag groceries and produce, all ages.",
    website: "https://missionbaycc.org",
    keywords: ["EXCELSIOR", "SILVER", "ECFP"],
  },
  {
    name: "The Free Farm Stand",
    slug: "free-farm-stand",
    type: "pantry",
    address: "Parque Ninos Unidos, 23rd St and Treat Ave, San Francisco, CA 94110",
    neighborhood: "Mission",
    lat: 37.7538,
    lng: -122.4107,
    phone: "(415) 684-8493",
    hours: "Sun 11:30 AM-12:30 PM (seasonal)",
    notes: "Free fresh produce, first-come first-served.",
    website: "https://www.thefreefarm.org",
    keywords: ["FREE FARM", "FARM STAND", "PRODUCE"],
  },
  {
    name: "Hamilton Families",
    slug: "hamilton-families",
    type: "shelter",
    address: "2567 Mission St, San Francisco, CA 94110",
    neighborhood: "Mission",
    lat: 37.7574,
    lng: -122.4187,
    phone: "(415) 321-2612",
    hours: "Mon-Fri 9 AM-5 PM",
    notes: "Family shelter and housing support; call intake.",
    website: "https://www.hamiltonfamilies.org",
    keywords: ["HAMILTON", "FAMILIES"],
  },
  {
    name: "Compass Family Services",
    slug: "compass-family-services",
    type: "shelter",
    address: "37 Grove St, San Francisco, CA 94102",
    neighborhood: "Civic Center",
    lat: 37.7785,
    lng: -122.4137,
    phone: "(415) 644-0504",
    hours: "Mon-Fri 9 AM-5 PM",
    notes: "Family shelter intake and support services.",
    website: "https://www.compass-sf.org",
    keywords: ["COMPASS"],
  },
  {
    name: "SF Community Health Center",
    slug: "sf-community-health-center",
    type: "clinic",
    address: "726 Polk St, 4th Floor, San Francisco, CA 94109",
    neighborhood: "Tenderloin",
    lat: 37.7845,
    lng: -122.4193,
    phone: "(415) 292-3400",
    hours: "Mon-Fri 9 AM-5 PM",
    notes: "Free/low-cost primary care, walk-ins welcome.",
    website: "https://www.sfchc.org",
    keywords: ["COMMUNITY HEALTH", "SFCHC", "CLINIC", "POLK"],
  },
  {
    name: "Dr. George W. Davis Senior Center",
    slug: "davis-senior-center",
    type: "pantry",
    address: "1753 Carroll Ave, San Francisco, CA 94124",
    neighborhood: "Bayview",
    lat: 37.7204,
    lng: -122.4028,
    phone: "(415) 822-1441",
    hours: "Mon-Fri 8 AM-5 PM",
    notes: "Senior services and food market programs.",
    keywords: ["DAVIS", "SENIOR", "BAYVIEW"],
  },
];

export const SEED_PROVIDER_PHONES = [
  "+14155550101",
  "+14155550102",
  "+14155550103",
  "+14155550104",
  "+14155550105",
  "+14155550106",
  "+14155550107",
  "+14155550108",
  "+14155550109",
  "+14155550110",
  "+14155550111",
  "+14155550112",
];

export const HELP_REPLY =
  "Nexus help:\n" +
  "  Update your site: \"MEALS 24 till 8pm\", \"SHELTER 3 beds\", \"CLOSED\", \"OPEN till 6\"\n" +
  "  Check what is open: text STATUS, or STATUS <neighborhood>\n" +
  "  This is a community tool -- always call the site to confirm.";
