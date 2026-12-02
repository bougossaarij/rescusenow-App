import { EmergencyStatus, EmergencyType } from "../gen/rescuenow/common/v1/common_pb";

export const TYPE_LABEL: Record<number, string> = {
  [EmergencyType.ACCIDENT]: "Accident",
  [EmergencyType.MEDICAL_EMERGENCY]: "Urgence médicale",
  [EmergencyType.FIRE]: "Incendie",
  [EmergencyType.OTHER]: "Autre",
};

export const STATUS_LABEL: Record<number, string> = {
  [EmergencyStatus.REPORTED]: "Signalée",
  [EmergencyStatus.ASSIGNED]: "Affectée",
  [EmergencyStatus.ON_THE_WAY]: "En route",
  [EmergencyStatus.RESOLVED]: "Résolue",
};

export const STATUS_CSS: Record<number, string> = {
  [EmergencyStatus.REPORTED]: "reported",
  [EmergencyStatus.ASSIGNED]: "assigned",
  [EmergencyStatus.ON_THE_WAY]: "ontheway",
  [EmergencyStatus.RESOLVED]: "resolved",
};
