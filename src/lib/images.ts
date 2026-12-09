import type { StaticImageData } from "next/image";
import ttOne from "../../public/images/gaming-table-tennis-1.webp";
import ttTwo from "../../public/images/gaming-table-tennis-2.webp";
import ttGroup from "../../public/images/gaming-table-tennis-group.webp";
import carromOne from "../../public/images/gaming-carrom-1.webp";
import carromTwo from "../../public/images/gaming-carrom-2.webp";
import chessOne from "../../public/images/gaming-chess-1.webp";
import chessTwo from "../../public/images/gaming-chess-2.webp";
import longTable from "../../public/images/coworking-long-table.webp";
import focus from "../../public/images/coworking-focus.webp";
import collab from "../../public/images/coworking-collab.webp";
import laptops from "../../public/images/coworking-laptops.webp";
import room from "../../public/images/coworking-room.webp";
import meetingProjector from "../../public/images/meeting-projector.webp";
import meetingTable from "../../public/images/meeting-table.webp";
import teamOne from "../../public/images/team-1.webp";
import teamTwo from "../../public/images/team-2.webp";
import eventSession from "../../public/images/event-session.webp";
import eventTalk from "../../public/images/event-talk.webp";
import eventGroup from "../../public/images/event-group.webp";
import eventHack from "../../public/images/event-hackathon.webp";
import eventHackTwo from "../../public/images/event-hackathon-2.webp";
import eventGroupTwo from "../../public/images/event-group-2.webp";
import academyClass from "../../public/images/academy-class.webp";
import northWall from "../../public/images/room-north-wall.webp";
import screenDown from "../../public/images/room-screen-down.webp";
import overview from "../../public/images/room-overview.webp";
import stairs from "../../public/images/room-stairs.webp";
import eastDesks from "../../public/images/room-east-desks.webp";
import northDesk from "../../public/images/room-north-desk.webp";
import techeveSign from "../../public/images/room-techeve-sign.webp";
import slatWall from "../../public/images/room-slat-wall.webp";
import kitchenCorridor from "../../public/images/room-kitchen-corridor.webp";
import eastWall from "../../public/images/room-east-wall.webp";
import westCorner from "../../public/images/room-west-corner.webp";

export interface Photo {
  src: StaticImageData;
  alt: string;
  tag: "The room" | "Gaming" | "Coworking" | "Meeting room" | "Events" | "Academy" | "Team";
}

export const img = {
  ttOne, ttTwo, ttGroup, carromOne, carromTwo, chessOne, chessTwo,
  longTable, focus, collab, laptops, room,
  meetingProjector, meetingTable, teamOne, teamTwo,
  eventSession, eventTalk, eventGroup, eventHack, eventHackTwo, eventGroupTwo, academyClass,
  northWall, screenDown, overview, stairs, eastDesks, northDesk, techeveSign, slatWall, kitchenCorridor, eastWall, westCorner,
};

/** Alt text doubles as image SEO — describe what's in the photo and where. */
export const gallery: Photo[] = [
  { src: longTable, alt: "Coworkers around the centre table — the TGC table tennis table under its conference mat — in Jaipur", tag: "Coworking" },
  { src: overview, alt: "The whole TGC room in Jaipur seen from the stairs: fold-down desks, wood-slat north wall and projector", tag: "The room" },
  { src: ttGroup, alt: "Friends playing table tennis in the TGC gaming zone in Jaipur", tag: "Gaming" },
  { src: meetingProjector, alt: "Team watching a projector presentation in the TGC meeting room", tag: "Meeting room" },
  { src: carromOne, alt: "Carrom board mid-game at the TGC gaming area", tag: "Gaming" },
  { src: eventGroup, alt: "Hackathon participants with the Superteam India banner at TGC Jaipur", tag: "Events" },
  { src: focus, alt: "Developers working on laptops at TGC coworking space", tag: "Coworking" },
  { src: chessOne, alt: "Chess pieces on a green board at TGC Jaipur", tag: "Gaming" },
  { src: academyClass, alt: "Techeve Academy class on the projector at TGC", tag: "Academy" },
  { src: ttOne, alt: "Player serving at the TGC table tennis table, wood-slat wall behind", tag: "Gaming" },
  { src: eventTalk, alt: "Speaker presenting to a builder community at TGC Jaipur", tag: "Events" },
  { src: collab, alt: "Mentor and intern pairing on a laptop at Techeve", tag: "Coworking" },
  { src: carromTwo, alt: "Player lining up a carrom shot at TGC", tag: "Gaming" },
  { src: eventSession, alt: "Hackathon session with a full table of laptops at TGC", tag: "Events" },
  { src: room, alt: "Quiet coworking morning at TGC with the projector screen", tag: "Coworking" },
  { src: chessTwo, alt: "Chess game on the combined chess and carrom table at TGC", tag: "Gaming" },
  { src: meetingTable, alt: "Two people at the meeting table in front of the projector screen", tag: "Meeting room" },
  { src: eventHackTwo, alt: "Builders hacking together on a weekend at TGC Jaipur", tag: "Events" },
  { src: ttTwo, alt: "Table tennis backhand at TGC gaming zone, Jaipur", tag: "Gaming" },
  { src: laptops, alt: "Notebook and laptops on the coworking desk at TGC", tag: "Coworking" },
  { src: eventGroupTwo, alt: "Community meetup group photo at TGC", tag: "Events" },
  { src: teamOne, alt: "Techeve team member in front of the Techeve logo on the projector", tag: "Team" },
  { src: eventHack, alt: "Hackathon registrations underway at TGC", tag: "Events" },
  { src: northWall, alt: "Wood-slat north wall at TGC with the projector screen rolled up and the table tennis table covered", tag: "The room" },
  { src: screenDown, alt: "Projector screen down on the north wall during a meeting at TGC", tag: "Meeting room" },
  { src: techeveSign, alt: "Lit Techeve sign on the wood-slat podcast wall at TGC", tag: "The room" },
  { src: eastDesks, alt: "Fold-down coworking desks under the AC on the east wall at TGC", tag: "Coworking" },
  { src: stairs, alt: "Stairs down into the TGC basement from street level", tag: "The room" },
  { src: northDesk, alt: "Desk and plant against the wood-slat wall at TGC", tag: "The room" },
  { src: slatWall, alt: "Corner desk beside the wood-slat wall at TGC", tag: "The room" },
  { src: kitchenCorridor, alt: "Passage to the kitchen and washroom on the west side of TGC", tag: "The room" },
  { src: eastWall, alt: "East wall desks and the staircase at TGC", tag: "The room" },
  { src: westCorner, alt: "West corner desk with the lit Techeve sign at TGC", tag: "The room" },
];
