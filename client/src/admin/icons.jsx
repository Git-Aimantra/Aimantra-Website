import {
  AlertTriangle, Briefcase, Building2, Factory, FileText, Film, HelpCircle, LayoutGrid, LayoutTemplate, Layers,
  List, Menu, PanelBottom, Quote, Scale, Search, Shield, User, Users, Square,
} from "lucide-react";

const MAP = {
  alert: AlertTriangle, briefcase: Briefcase, building: Building2, factory: Factory, "file-text": FileText, film: Film,
  help: HelpCircle, grid: LayoutGrid, layout: LayoutTemplate, layers: Layers, list: List, menu: Menu,
  "panel-bottom": PanelBottom, quote: Quote, scale: Scale, search: Search, shield: Shield, user: User, users: Users,
};

/** Small icon for a content section (names come from editor/sectionMeta.js). */
export function SectionIcon({ name, size = 18 }) {
  const Icon = MAP[name] || Square;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}
