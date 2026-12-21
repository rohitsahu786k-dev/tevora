import { OverviewSection } from "@/components/products/showcase/sections/overview-section";
import type { Sector } from "@/types/content";

const planningNotes: Record<string, [string, string, string]> = {
  "higher-education": [
    "Mark where the lecturer stands, where groups gather and where students present. Check sightlines from the back row before choosing a lectern or mobile display.",
    "Agree on a common layout for controls, laptop connections and power across teaching rooms. Record exceptions for specialist labs and large lecture theatres.",
    "Leave access to the rack, cables and ventilation panels. Walk through a device swap with the campus AV team before fixing furniture in place.",
  ],
  schools: [
    "Put the controls teachers use every day within easy reach of the teaching position.",
    "Plan where shared devices charge and who can open the equipment storage.",
    "Sketch both whole-class and small-group layouts. Check that display stands can move between them without trailing cables.",
  ],
  corporate: [
    "Check the camera view from every seat, including the seats closest to the display.",
    "Mark table connections, floor boxes and display positions on the same drawing.",
    "Check that the support team can replace a conferencing unit without removing the table or wall panels.",
  ],
  government: [
    "Map speaking positions, public seating and the view of shared displays from each area.",
    "Separate visitor connections from staff controls and identify which equipment bays need restricted access.",
    "Plan a service route to microphones, cables and AV racks that keeps public circulation clear.",
  ],
  healthcare: [
    "Walk through who uses the display and controls during consultations, team reviews and training.",
    "Identify equipment shared across rooms and check storage, charging and movement routes.",
    "Agree on access to devices and cable routes with the facilities team before installation.",
  ],
  hospitality: [
    "Check the guest view of displays, lecterns and cable runs from the entrance and seating area.",
    "Compare banquet, conference and presentation layouts. Mark storage for equipment between events.",
    "Plan concealed connections and an accessible place for event staff to reach controls.",
  ],
  "public-spaces": [
    "Trace the visitor journey from arrival to the first screen and check the visibility of directions.",
    "Identify exposed cables and devices and agree on access for authorised staff.",
    "Review screen reach, approach space and viewing angles with seated and standing users.",
  ],
  "broadcast-media": [
    "List the devices at each production position and mark the kit that operators share.",
    "Group frequently used controls around the operator and check sightlines to preview screens.",
    "Label cable paths and allow access to the rear of equipment for changes between productions.",
  ],
  "control-command": [
    "Check sightlines to the shared video wall above workstation monitors from every operator position.",
    "Walk through handovers and maintenance while adjacent workstations remain in use.",
    "Record rack depth, ventilation space and spare cable routes for the next equipment change.",
  ],
  "training-centres": [
    "Map the instructor demonstration position and the equipment each participant needs for practice.",
    "Compare a front-facing layout with group tables and check display visibility in both.",
    "Plan charging, storage and reset tasks for the time between sessions.",
  ],
  "events-venues": [
    "Draw the stage, audience and presenter positions for each event format.",
    "Mark confidence monitors, lecterns and production desks alongside the power and signal routes.",
    "Check the route from storage to stage and agree where technicians can swap equipment during a changeover.",
  ],
  "houses-of-worship": [
    "Check views of the platform and shared displays from the congregation and production desk.",
    "Choose equipment positions and cable routes that preserve the main architectural features.",
    "Walk through a typical service with volunteers and separate everyday controls from technical settings.",
  ],
};

export function SectorPlanning({
  sector,
  notesOverride,
}: {
  sector: Sector;
  notesOverride?: string[];
}) {
  const notes = notesOverride ?? planningNotes[sector.slug];
  if (!notes) return null;
  return (
    <OverviewSection
      id="planning"
      eyebrow="Design support"
      title="Planning priorities"
      columns={["Priority", "What to check"]}
      statement={`Check these priorities early when planning a ${sector.name.toLowerCase()} space.`}
      aside={{
        title: "Design support",
        copy: "Ask ONESPACE to review these points against your floor plan and equipment list.",
      }}
      pillars={sector.challenges.map((challenge, i) => ({
        label: challenge,
        copy: notes[i] ?? "",
      }))}
      links={[]}
    />
  );
}
