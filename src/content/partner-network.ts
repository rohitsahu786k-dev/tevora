import type { PartnerType } from "@/types/partner";

export const advantages = [
  [
    "A Comprehensive Product Portfolio",
    "Explore technology furniture for presentation, collaboration, learning, display and specialist applications.",
  ],
  [
    "Designed for Technology Integration",
    "Deliver furniture designed around AV equipment, connectivity, power, cable management and everyday usability.",
  ],
  [
    "Design & Engineering Support",
    "Access technical guidance, product drawings and configuration assistance to support your project requirements.",
  ],
  [
    "Sales & Marketing Support",
    "Strengthen your customer presentations with product literature, visual assets and specification resources.",
  ],
  [
    "Project-Based Solutions",
    "Work with our team to identify suitable products, configurations and finishes for individual project requirements.",
  ],
  [
    "Long-Term Collaboration",
    "Build a professional business relationship focused on customer satisfaction, consistent quality and shared growth.",
  ],
] as const;

export const opportunities = [
  [
    "authorised-dealer",
    "Authorised Dealer",
    "Expand your furniture portfolio with technology-integrated products for corporate, education and specialist environments.",
    "Furniture dealers, AV resellers and solution providers.",
    "Apply as a Dealer",
  ],
  [
    "av-integration-partner",
    "AV Integration Partner",
    "Bring furniture and audiovisual technology together to deliver more complete meeting, learning and collaboration environments.",
    "AV system integrators and unified communication solution providers.",
    "Become an AV Partner",
  ],
  [
    "distribution-partner",
    "Distribution Partner",
    "Introduce ONESPACE products to new markets through your established distribution network, sales channels and regional expertise.",
    "Regional, national and international distributors.",
    "Become a Distributor",
  ],
  [
    "design-specification-partner",
    "Design & Specification Partner",
    "Specify technology-integrated furniture with access to product information, technical drawings and configuration guidance.",
    "Architects, interior designers, AV consultants and project consultants.",
    "Partner With Us",
  ],
  [
    "education-solutions-partner",
    "Education Solutions Partner",
    "Create flexible, technology-ready learning environments with furniture designed for classrooms, lecture theatres, training rooms and campuses.",
    "Educational infrastructure and learning technology solution providers.",
    "Explore Education Partnership",
  ],
  [
    "specialist-solutions-partner",
    "Specialist Solutions Partner",
    "Deliver furniture solutions for environments with specialised operational, equipment and technology requirements.",
    "Specialist project companies serving control rooms, government, healthcare, broadcast and simulation environments.",
    "Explore Specialist Partnership",
  ],
  [
    "technology-alliance-partner",
    "Technology Alliance Partner",
    "Collaborate on furniture and technology compatibility to develop coordinated solutions for shared market opportunities.",
    "AV, display, audio, connectivity and technology manufacturers.",
    "Explore Technology Alliance",
  ],
] as const satisfies readonly (readonly [
  PartnerType,
  string,
  string,
  string,
  string,
])[];

export const partnerIndustries = [
  [
    "Corporate & Workplaces",
    "corporate",
    "/images/01_Corporate_and_Workplaces/06_a_bright_modern_corporate_open_plan_office_interio.webp",
  ],
  [
    "Education & Universities",
    "higher-education",
    "/images/02_Education_and_Universities/09_students_crossing_a_modern_campus_courtyard.webp",
  ],
  [
    "Government & Public Sector",
    "government",
    "/images/03_Government_and_Public_Sector/08_a_wide_angle_realistic_photo_of_a_modern_governme.webp",
  ],
  [
    "Healthcare",
    "healthcare",
    "/images/04_Healthcare/07_a_bright_modern_hospital_reception_and_waiting_ar.webp",
  ],
  [
    "Hospitality",
    "hospitality",
    "/images/05_Hospitality/04_a_luxurious_spacious_hotel_lobby_reception_scene.webp",
  ],
  [
    "Broadcast & Media",
    "broadcast-media",
    "/images/06_Broadcast_and_Media/05_behind_the_scenes_newsroom_studio.webp",
  ],
  [
    "Control & Command Centres",
    "control-command",
    "/images/07_Control_and_Command_Centres/03_high_tech_operations_control_room.webp",
  ],
  [
    "Training & Simulation",
    "training-centres",
    "/images/08_Training_and_Simulation/03_industrial_simulator_training_session.webp",
  ],
  [
    "Public & Interactive Spaces",
    "public-spaces",
    "/images/09_Public_and_Interactive_Spaces/03_interactive_museum_discovery_hall.webp",
  ],
  [
    "Events & Venues",
    "events-venues",
    "/images/10_Events_and_Venues/03_conference_hall_panel_and_audience.webp",
  ],
] as const;

export const journey = [
  [
    "Apply",
    "Tell us about your organisation, experience, market presence and partnership interests.",
  ],
  [
    "Connect",
    "Our team reviews your application and connects with you to understand your business capabilities.",
  ],
  [
    "Align",
    "Together, we discuss product opportunities, market requirements, technical support and commercial arrangements.",
  ],
  [
    "Get Started",
    "Following mutual agreement and approval, begin your partnership journey with ONESPACE.",
  ],
] as const;

export const networkFaqs = [
  [
    "Who can become an ONESPACE partner?",
    "Furniture dealers, AV integrators, distributors, architects, consultants, technology providers and specialist project organisations can apply for relevant partnership opportunities.",
  ],
  [
    "Can I apply for more than one partnership category?",
    "Yes. Organisations can express interest in multiple partnership categories based on their business activities and capabilities.",
  ],
  [
    "What support does ONESPACE provide to its partners?",
    "Support may include product training, technical documentation, design guidance, configuration assistance, marketing resources and project coordination, depending on the partnership arrangement.",
  ],
  [
    "Can international companies apply?",
    "International organisations are welcome to express their interest. Applications are reviewed based on market requirements, business capabilities and regional opportunities.",
  ],
  [
    "Can partners request customised product solutions?",
    "Project-specific configurations and customisation requirements can be discussed with our team, subject to technical feasibility and commercial review.",
  ],
  [
    "What happens after I submit my application?",
    "Our team will review your organisation profile and partnership interests. Suitable applicants will be contacted to discuss opportunities and the next steps. Submission does not guarantee approval.",
  ],
].map(([title, content]) => ({ title, content }));
