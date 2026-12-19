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
import ioclCrowd from "../../public/images/iocl-tt-trials-crowd.webp";
import ioclMatch from "../../public/images/iocl-tt-trials-match.webp";
import ioclSheet from "../../public/images/iocl-tt-trials-sheet.webp";
import loungeSeating from "../../public/images/room-lounge-seating.webp";
import trophyCabinet from "../../public/images/room-trophy-cabinet.webp";
import ttRallyOne from "../../public/images/gaming-tt-rally-1.webp";
import ttRallyTwo from "../../public/images/gaming-tt-rally-2.webp";
import ttRallyThree from "../../public/images/gaming-tt-rally-3.webp";
import ttRallyFour from "../../public/images/gaming-tt-rally-4.webp";

import vidIoclStairs from "../../public/videos/iocl-tt-trials-stairs.webp";
import vidIoclVertical from "../../public/videos/iocl-tt-trials-rally-vertical.webp";
import vidIoclServe from "../../public/videos/iocl-tt-trials-serve.webp";
import vidIoclPoint from "../../public/videos/iocl-tt-trials-point.webp";
import vidGaming1 from "../../public/videos/gaming-tt-match-1.webp";
import vidGaming2 from "../../public/videos/gaming-tt-match-2.webp";
import vidGaming3 from "../../public/videos/gaming-tt-match-3.webp";
import vidGaming4 from "../../public/videos/gaming-tt-match-4.webp";
import vidGaming5 from "../../public/videos/gaming-tt-match-5.webp";
import vidGaming6 from "../../public/videos/gaming-tt-match-6.webp";
import vidGaming7 from "../../public/videos/gaming-tt-match-7.webp";

export interface Photo {
  src: StaticImageData;
  alt: string;
  tag:
    | "The room"
    | "Gaming"
    | "Coworking"
    | "Meeting room"
    | "Events"
    | "Academy"
    | "Team";
}

export interface VideoClip {
  src: string;
  poster: StaticImageData;
  alt: string;
  duration: string;
  tag: Photo["tag"];
}

export const img = {
  ttOne,
  ttTwo,
  ttGroup,
  carromOne,
  carromTwo,
  chessOne,
  chessTwo,
  longTable,
  focus,
  collab,
  laptops,
  room,
  meetingProjector,
  meetingTable,
  teamOne,
  teamTwo,
  eventSession,
  eventTalk,
  eventGroup,
  eventHack,
  eventHackTwo,
  eventGroupTwo,
  academyClass,
  northWall,
  screenDown,
  overview,
  stairs,
  eastDesks,
  northDesk,
  techeveSign,
  slatWall,
  kitchenCorridor,
  eastWall,
  westCorner,
  ioclCrowd,
  ioclMatch,
  ioclSheet,
  loungeSeating,
  trophyCabinet,
  ttRallyOne,
  ttRallyTwo,
  ttRallyThree,
  ttRallyFour,
};

/** Alt text doubles as image SEO - describe what's in the photo and where. */
export const gallery: Photo[] = [
  {
    src: longTable,
    alt: "Coworkers around the centre table - the TGC table tennis table under its conference mat - in Jaipur",
    tag: "Coworking",
  },
  {
    src: overview,
    alt: "The whole TGC room in Jaipur seen from the stairs: fold-down desks, wood-slat north wall and projector",
    tag: "The room",
  },
  {
    src: ttGroup,
    alt: "Friends playing table tennis in the TGC gaming zone in Jaipur",
    tag: "Gaming",
  },
  {
    src: ttRallyFour,
    alt: "Dynamic forehand lunge at the table tennis table during the IOCL sports trials at TGC Jaipur",
    tag: "Gaming",
  },
  {
    src: meetingProjector,
    alt: "Team watching a projector presentation in the TGC meeting room",
    tag: "Meeting room",
  },
  {
    src: carromOne,
    alt: "Carrom board mid-game at the TGC gaming area",
    tag: "Gaming",
  },
  {
    src: eventGroup,
    alt: "Hackathon participants with the Superteam India banner at TGC Jaipur",
    tag: "Events",
  },
  {
    src: ioclCrowd,
    alt: "Players and spectators watching the IOCL table tennis sports trials at TGC Jaipur",
    tag: "Events",
  },
  {
    src: focus,
    alt: "Developers working on laptops at TGC coworking space",
    tag: "Coworking",
  },
  {
    src: chessOne,
    alt: "Chess pieces on a green board at TGC Jaipur",
    tag: "Gaming",
  },
  {
    src: academyClass,
    alt: "Techeve Academy class on the projector at TGC",
    tag: "Academy",
  },
  {
    src: ttRallyOne,
    alt: "Competitive table tennis rally at the TGC championship table during IOCL trials",
    tag: "Gaming",
  },
  {
    src: ttRallyTwo,
    alt: "Table tennis match point in action at TGC Jaipur",
    tag: "Gaming",
  },
  {
    src: ttRallyThree,
    alt: "Fast forehand exchange on the blue TT table with wood-slat wall behind at TGC",
    tag: "Gaming",
  },
  {
    src: ioclMatch,
    alt: "IOCL table tennis sports trial match underway on the championship table at TGC",
    tag: "Events",
  },
  {
    src: ioclSheet,
    alt: "Players reviewing the IOCL table tennis trial match sheet in front of the Techeve sign",
    tag: "Events",
  },
  {
    src: ttOne,
    alt: "Player serving at the TGC table tennis table, wood-slat wall behind",
    tag: "Gaming",
  },
  {
    src: eventTalk,
    alt: "Speaker presenting to a builder community at TGC Jaipur",
    tag: "Events",
  },
  {
    src: collab,
    alt: "Mentor and intern pairing on a laptop at Techeve",
    tag: "Coworking",
  },
  {
    src: carromTwo,
    alt: "Player lining up a carrom shot at TGC",
    tag: "Gaming",
  },
  {
    src: eventSession,
    alt: "Hackathon session with a full table of laptops at TGC",
    tag: "Events",
  },
  {
    src: room,
    alt: "Quiet coworking morning at TGC with the projector screen",
    tag: "Coworking",
  },
  {
    src: chessTwo,
    alt: "Chess game on the combined chess and carrom table at TGC",
    tag: "Gaming",
  },
  {
    src: meetingTable,
    alt: "Two people at the meeting table in front of the projector screen",
    tag: "Meeting room",
  },
  {
    src: eventHackTwo,
    alt: "Builders hacking together on a weekend at TGC Jaipur",
    tag: "Events",
  },
  {
    src: ttTwo,
    alt: "Table tennis backhand at TGC gaming zone, Jaipur",
    tag: "Gaming",
  },
  {
    src: laptops,
    alt: "Notebook and laptops on the coworking desk at TGC",
    tag: "Coworking",
  },
  {
    src: eventGroupTwo,
    alt: "Community meetup group photo at TGC",
    tag: "Events",
  },
  {
    src: teamOne,
    alt: "Techeve team member in front of the Techeve logo on the projector",
    tag: "Team",
  },
  {
    src: eventHack,
    alt: "Hackathon registrations underway at TGC",
    tag: "Events",
  },
  {
    src: loungeSeating,
    alt: "Waiting lounge and seating area with the Techeve banner at TGC Jaipur",
    tag: "The room",
  },
  {
    src: trophyCabinet,
    alt: "Trophy showcase and Techeve Gaming & Co-working banner in the TGC lounge",
    tag: "The room",
  },
  {
    src: northWall,
    alt: "Wood-slat north wall at TGC with the projector screen rolled up and the table tennis table covered",
    tag: "The room",
  },
  {
    src: screenDown,
    alt: "Projector screen down on the north wall during a meeting at TGC",
    tag: "Meeting room",
  },
  {
    src: techeveSign,
    alt: "Lit Techeve sign on the wood-slat podcast wall at TGC",
    tag: "The room",
  },
  {
    src: eastDesks,
    alt: "Fold-down coworking desks under the AC on the east wall at TGC",
    tag: "Coworking",
  },
  {
    src: stairs,
    alt: "Stairs down into the TGC basement from street level",
    tag: "The room",
  },
  {
    src: northDesk,
    alt: "Desk and plant against the wood-slat wall at TGC",
    tag: "The room",
  },
  {
    src: slatWall,
    alt: "Corner desk beside the wood-slat wall at TGC",
    tag: "The room",
  },
  {
    src: kitchenCorridor,
    alt: "Passage to the kitchen and washroom on the west side of TGC",
    tag: "The room",
  },
  {
    src: eastWall,
    alt: "East wall desks and the staircase at TGC",
    tag: "The room",
  },
  {
    src: westCorner,
    alt: "West corner desk with the lit Techeve sign at TGC",
    tag: "The room",
  },
];

export const videos: VideoClip[] = [
  {
    src: "/videos/iocl-tt-trials-stairs.mp4",
    poster: vidIoclStairs,
    alt: "IOCL table tennis sports trials rally viewed from the TGC stairs",
    duration: "0:15",
    tag: "Events",
  },
  {
    src: "/videos/iocl-tt-trials-rally-vertical.mp4",
    poster: vidIoclVertical,
    alt: "IOCL sports trials table tennis match rally at TGC Jaipur",
    duration: "0:06",
    tag: "Events",
  },
  {
    src: "/videos/iocl-tt-trials-serve.mp4",
    poster: vidIoclServe,
    alt: "IOCL table tennis trials serve and return at TGC",
    duration: "0:04",
    tag: "Events",
  },
  {
    src: "/videos/iocl-tt-trials-point.mp4",
    poster: vidIoclPoint,
    alt: "Fast table tennis point during the IOCL trials at TGC",
    duration: "0:03",
    tag: "Events",
  },
  {
    src: "/videos/gaming-tt-match-7.mp4",
    poster: vidGaming7,
    alt: "Extended table tennis rally on the championship table at TGC Jaipur",
    duration: "0:06",
    tag: "Gaming",
  },
  {
    src: "/videos/gaming-tt-match-6.mp4",
    poster: vidGaming6,
    alt: "Forehand and backhand table tennis rally at TGC gaming zone",
    duration: "0:05",
    tag: "Gaming",
  },
  {
    src: "/videos/gaming-tt-match-5.mp4",
    poster: vidGaming5,
    alt: "Competitive table tennis exchange during IOCL trials at TGC",
    duration: "0:04",
    tag: "Gaming",
  },
  {
    src: "/videos/gaming-tt-match-1.mp4",
    poster: vidGaming1,
    alt: "Quick table tennis rally at TGC Jaipur",
    duration: "0:03",
    tag: "Gaming",
  },
  {
    src: "/videos/gaming-tt-match-2.mp4",
    poster: vidGaming2,
    alt: "Table tennis serve return at TGC gaming zone",
    duration: "0:02",
    tag: "Gaming",
  },
  {
    src: "/videos/gaming-tt-match-3.mp4",
    poster: vidGaming3,
    alt: "Mid-rally counter shot on the blue TT table at TGC",
    duration: "0:02",
    tag: "Gaming",
  },
  {
    src: "/videos/gaming-tt-match-4.mp4",
    poster: vidGaming4,
    alt: "Fast table tennis point at TGC Jaipur",
    duration: "0:02",
    tag: "Gaming",
  },
];
