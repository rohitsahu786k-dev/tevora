// Crop coordinates refer to the 540 x 360 concept sheets.
type AccessoryGuide = {
  category: string;
  intro: string;
  installation: string;
  fit: string;
  checks: [string, string][];
  related: string[];
  concepts: [string, number, number, number, number, string?][];
};

export const accessoryGuides: Record<string, AccessoryGuide> = {
  "soundbar-mounting": {
    installation:
      "Allow space above or below the display for the soundbar and its connectors. Keep the camera, screen sensors and speaker grille clear.",
    fit: "Share the mounting hole spacing and weight of the soundbar. For a screen-mounted bracket, include the display's VESA pattern.",
    category: "Audio mounting",
    intro:
      "Give your soundbar a dedicated position above or below the display. Keep the tabletop clear and leave room for cables behind the screen.",
    checks: [
      ["Soundbar", "Make, model, weight and mounting points"],
      ["Display", "Screen size, model and stand or cart"],
      ["Placement", "Preferred position, camera clearance and cable exits"],
    ],
    related: ["display-mounting", "camera-mounting", "cable-management"],
    concepts: [
      ["Twin-arm bracket", 174, 7, 164, 129],
      ["Wall shelf", 348, 35, 190, 93],
      ["Suspended support", 5, 118, 155, 103],
    ],
  },
  "display-mounting": {
    installation:
      "Mark the screen centreline and the extent of the display on the layout. Allow space behind the panel for plugs and at the sides for any arm movement.",
    fit: "Send the screen model and a drawing of the mounting surface. The team can check the load, VESA hole spacing and fixing points together.",
    category: "Screen support",
    intro:
      "Position one or more screens at a comfortable viewing height. Choose a mounting layout that leaves room for connectors and nearby AV equipment.",
    checks: [
      ["Screen", "Model, weight and rear mounting pattern (VESA)"],
      ["Layout", "Number of screens, orientation and viewing height"],
      ["Support", "Stand, wall or desk details and available clearance"],
    ],
    related: ["camera-mounting", "soundbar-mounting", "device-shelves"],
    concepts: [
      [
        "Display rail",
        197,
        237,
        175,
        102,
        "polygon(0 0,28% 0,36% 11%,63% 11%,68% 0,100% 0,100% 100%,0 100%)",
      ],
      [
        "Dual monitor arms",
        176,
        61,
        213,
        131,
        "polygon(0 12%,15% 5%,100% 0,100% 54%,75% 98%,48% 100%,28% 91%,0 63%)",
      ],
      [
        "Articulated wall bracket",
        22,
        220,
        158,
        120,
        "polygon(0 0,51% 0,69% 18%,100% 18%,100% 100%,0 100%)",
      ],
    ],
  },
  "camera-mounting": {
    installation:
      "Mark the lens position relative to the screen and seating. Leave room for the camera to move and for cables to exit without crossing the display.",
    fit: "Include the camera base dimensions and fixing pattern. A room plan helps the team check whether the nearest and furthest seats fall within the field of view.",
    category: "Video conferencing",
    intro:
      "Frame the people at the table without blocking the screen. Plan the camera position around the seating layout, lens angle and cable route.",
    checks: [
      ["Camera", "Model, weight and mounting interface"],
      ["View", "Seating plan and distance to the furthest seat"],
      ["Position", "Display height and space above or below the screen"],
    ],
    related: ["soundbar-mounting", "display-mounting", "connectivity"],
    concepts: [
      ["Curved wall arm", 17, 25, 138, 95],
      ["Articulated support", 153, 58, 100, 81],
      ["Straight wall arm", 375, 21, 155, 82],
    ],
  },
  "device-shelves": {
    installation:
      "Measure the space with the device plugged in. Keep vents clear and leave enough room to disconnect cables and remove the device for servicing.",
    fit: "Include the weight of power adapters and any other equipment sharing the shelf. Confirm the mounting surface and shelf depth before ordering.",
    category: "Equipment support",
    intro:
      "Keep a media player, small computer or controller close to the display. A dedicated shelf frees up the work surface and keeps ports within reach.",
    checks: [
      ["Device", "Dimensions and weight, including any adapters"],
      ["Shelf position", "Furniture model, available width and working height"],
      ["Access", "Vent openings, connector depth and service clearance"],
    ],
    related: ["cable-management", "power", "connectivity"],
    concepts: [
      ["Slotted shelf", 6, 13, 174, 89],
      ["Wood-effect shelf", 3, 105, 172, 79],
      ["Transparent shelf", 362, 100, 175, 79],
    ],
  },
  "rack-integration": {
    installation:
      "Prepare a rack layout showing the position of each device. Allow room behind the rails for connectors and in front for doors and sliding trays.",
    fit: "Share the rack height in units (U), rail spacing and depth of the longest device with cables attached. Include equipment weights and ventilation needs.",
    category: "AV equipment",
    intro:
      "Bring AV equipment into the furniture and keep the front panels accessible. Plan space for the rack, rear connections and future servicing together.",
    checks: [
      ["Equipment", "Device list, rack units (U), depth and weight"],
      ["Furniture", "Internal dimensions and front or rear access"],
      ["Services", "Power, ventilation and space for cable bends"],
    ],
    related: ["equipment-cooling", "cable-management", "security"],
    concepts: [
      ["Sliding rack tray", 180, 9, 172, 95],
      ["Vented rack shelf", 4, 14, 169, 99],
      [
        "Cable guide",
        363,
        103,
        169,
        86,
        "polygon(0 0,68% 0,100% 17%,100% 100%,42% 100%,0 74%)",
      ],
    ],
  },
  power: {
    installation:
      "Mark where users need outlets and where the furniture connects to the room supply. Check the space beneath the worktop for the module and cable exit.",
    fit: "Specify the installation country, plug types and devices used together. Confirm the proposed module and cut-out dimensions before any worktop is cut.",
    category: "Power access",
    intro:
      "Put power where people plug in. Plan outlets for laptops at the table and separate connections for equipment that stays in the room.",
    checks: [
      ["Location", "Installation country and required socket type"],
      ["Devices", "Plug count, equipment ratings and charging needs"],
      ["Access", "Furniture model, outlet positions and supply location"],
    ],
    related: ["connectivity", "cable-management", "device-shelves"],
    concepts: [
      ["Recessed power module", 412, 31, 126, 73],
      [
        "Desktop outlets",
        199,
        26,
        133,
        67,
        "polygon(0 0,100% 0,100% 100%,56% 100%,0 87%)",
      ],
      ["Power strip", 4, 10, 192, 68],
    ],
  },
  connectivity: {
    installation:
      "Trace each connection from the user position to the room equipment. Allow space behind the panel for adapters and cable bends.",
    fit: "List the ports at both ends of each connection. For USB-C, specify whether you need video, data or charging so the team can check the full connection.",
    category: "Signal and data",
    intro:
      "Give presenters a clear place to connect a laptop or share a screen. Group the ports people use most at the table or presentation station.",
    checks: [
      ["Connections", "Required ports, quantities and device models"],
      ["Signal path", "Source, destination and cable distance"],
      ["Furniture", "Surface thickness, available cut-out and access below"],
    ],
    related: ["power", "cable-management", "rack-integration"],
    concepts: [
      [
        "Recessed connection panel",
        1,
        16,
        169,
        88,
        "polygon(0 0,100% 0,100% 100%,66% 100%,38% 85%,0 85%)",
      ],
      ["Round connection module", 171, 12, 112, 99],
      ["Desktop hub", 103, 116, 111, 69],
    ],
  },
  "cable-management": {
    installation:
      "Map cable runs between the worktop, equipment and floor outlet. Check the full travel of adjustable surfaces and leave access to replace cables.",
    fit: "Share the number of cables and the dimensions of the largest plug. Check the tray capacity and the space available for a flexible spine.",
    category: "Cable routing",
    intro:
      "Guide cables from the work surface to the equipment below. Leave enough slack for moving parts and keep connections accessible for maintenance.",
    checks: [
      ["Cables", "Cable count, connector sizes and bundle diameter"],
      ["Route", "Entry points, exit points and distance between them"],
      ["Movement", "Height travel, sliding parts and service access"],
    ],
    related: ["connectivity", "power", "rack-integration"],
    concepts: [
      ["Flexible cable spine", 436, 6, 99, 113],
      [
        "Cable sleeve",
        3,
        211,
        167,
        80,
        "polygon(0 0,100% 0,100% 30%,59% 100%,0 100%)",
      ],
      [
        "Cable brush plate",
        185,
        153,
        124,
        56,
        "polygon(0 24%,72% 0,100% 0,100% 65%,46% 100%,0 100%)",
      ],
    ],
  },
  mobility: {
    installation:
      "Measure the route between rooms, including thresholds, turns and lift openings. Mark the parking position and where users can reach the brakes.",
    fit: "Share the loaded furniture weight and floor finish. Confirm the wheel attachment, added height and clearance under the base.",
    category: "Mobile furniture",
    intro:
      "Move shared AV equipment between rooms and park it where people need it. Plan the wheels and handles around the route the furniture will travel.",
    checks: [
      ["Load", "Furniture model and total weight with equipment"],
      ["Route", "Floor finish, thresholds and narrowest doorway"],
      ["Parking", "Working position, space to turn and locking needs"],
    ],
    related: ["cable-management", "display-mounting", "security"],
    concepts: [
      ["Locking castor", 11, 5, 88, 85],
      ["Twin-wheel castors", 104, 13, 116, 77],
      ["Mobile base", 402, 259, 134, 67],
    ],
  },
  security: {
    installation:
      "Identify the doors, drawers and panels that need controlled access. Check the space behind each panel for the lock body and latch.",
    fit: "Share panel thickness, hinge position and existing cut-outs. Specify who needs access and whether keys or a keypad suit the room.",
    category: "Equipment access",
    intro:
      "Limit access to equipment in shared rooms while keeping everyday controls available. Choose which compartments staff need to open for service.",
    checks: [
      ["Equipment", "Devices, removable items and exposed connections"],
      ["Access", "Who needs entry and how often"],
      ["Furniture", "Door, drawer or panel dimensions and existing hardware"],
    ],
    related: ["rack-integration", "device-shelves", "cable-management"],
    concepts: [
      ["Locking cabinet", 6, 248, 291, 105],
      ["Key lock", 14, 15, 74, 76],
      ["Keypad access", 118, 15, 69, 77],
    ],
  },
  accessibility: {
    installation:
      "Review the approach to the workstation with its users. Keep knee space clear of brackets and cables and place controls within their preferred reach.",
    fit: "Share the intended working heights and clearance requirements. Check the layout against the accessibility requirements for your project.",
    category: "User access",
    intro:
      "Plan a workstation around the people who use it. Consider seated reach, clear space beneath the surface and controls that are easy to find and operate.",
    checks: [
      ["Users", "Preferred working positions and reach requirements"],
      ["Clearance", "Approach space, knee room and surface height"],
      ["Controls", "Preferred position, visual cues and operating needs"],
    ],
    related: ["power", "connectivity", "cable-management"],
    concepts: [
      ["Seated workstation", 127, 240, 217, 117],
      ["Height controls", 219, 17, 79, 70],
      ["Accessible connections", 432, 28, 94, 57],
    ],
  },
  "equipment-cooling": {
    installation:
      "Mark the air intake and exhaust positions on the cabinet plan. Keep cable bundles clear of the airflow path and leave maintenance access to fans and filters.",
    fit: "Include the device list, heat output and operating hours. Confirm airflow direction, available vent area and room noise limits before choosing a cooling option.",
    category: "Thermal management",
    intro:
      "Give enclosed AV equipment a clear path for cool air to enter and warm air to leave. Plan ventilation around the devices and the room’s noise limits.",
    checks: [
      ["Heat load", "Equipment models, heat output and operating hours"],
      ["Enclosure", "Cabinet dimensions, vent locations and clearances"],
      ["Room", "Ambient temperature and acceptable fan noise"],
    ],
    related: ["rack-integration", "cable-management", "power"],
    concepts: [
      ["Ventilated workstation", 9, 245, 220, 112],
      ["Cabinet fan", 113, 15, 89, 74],
      ["Top vents", 222, 19, 90, 70],
    ],
  },
};

export function accessoryKey(slug: string, style?: string) {
  return (
    "accessory:" +
    slug +
    (style ? ":" + style.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "")
  );
}
