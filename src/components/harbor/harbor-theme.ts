/**
 * The harbor palette in one place.
 *
 * The 3D harbor and its SVG fallback share a midnight palette.
 * Cobalt stays on the boat. The light route is distinct from the water.
 */
export class HarborTheme {
  /** The boat and active finding use cobalt. Mint picks out the route and markers. */
  static readonly ACCENT = "#377bff";
  static readonly SIGNAL = "#99ffeb";
  static readonly ACCENT_DEEP = "#1445c2";
  static readonly INK = "#020613";
  static readonly PAPER = "#334768";
  static readonly CREAM = "#89a5d2";

  static readonly SKY_TOP = "#010208";
  static readonly SKY_MID = "#03091a";
  static readonly SKY_HORIZON = "#193868";
  static readonly SEA_NEAR = "#01040b";
  static readonly SEA_FAR = "#071831";
  static readonly SEA_CREST = "#123b76";
  static readonly LAMP = "#cbfff7";
  static readonly WINDOW_LIT = "#ffdc9f";

  // Recolour the named Blender materials without altering the authored models.
  static readonly MATERIALS: Record<string, string> = {
    pal_ink: HarborTheme.INK, pal_band: HarborTheme.INK,
    pal_cobalt: HarborTheme.ACCENT, pal_cobaltDeep: "#123ac8",
    pal_cream: HarborTheme.CREAM, pal_sail: "#88a5cb", pal_white: "#c8e4ff",
    pal_paper: HarborTheme.PAPER, pal_sand: "#213456", pal_sandDark: "#13203a",
    pal_rock: "#253959", pal_rockDark: "#0b142a",
    pal_sage: "#183055", pal_sageDark: "#0b1e38",
    pal_wood: "#34496a", pal_woodDark: "#162537",
    pal_roof: "#1e324a", pal_roofAlt: "#2b4360", pal_glass: "#24477b",
    pal_stone: "#385681", pal_stoneDark: "#273951", pal_beak: "#8df9da",
    pal_alloy: "#91b3d8", pal_teak: "#aa8065", pal_slate: "#385c86",
    pal_brass: "#dcae76", pal_swell: "#48bcff"
  };
}
