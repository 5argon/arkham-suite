import type { TaggedCard } from "../type.ts";
import rcore from "./rcore.ts";
import dwl from "./dwl.ts";
import ptc from "./ptc.ts";
import tfa from "./tfa.ts";
import nat from "./nat.ts";
import har from "./har.ts";
import win from "./win.ts";
import jac from "./jac.ts";
import ste from "./ste.ts";
import tcu from "./tcu.ts";
import tde from "./tde.ts";
import tic from "./tic.ts";
import eote from "./eote.ts";
import tsk from "./tsk.ts";
import fhv from "./fhv.ts";
import tdc from "./tdc.ts";
import and from "./and.ts";
import car from "./car.ts";
import mar from "./mar.ts";
import mig from "./mig.ts";
import tom from "./tom.ts";
import core2026 from "./core2026.ts";
import rtnotz from "./rtnotz.ts";
import rtdwl from "./rtdwl.ts";
import rtptc from "./rtptc.ts";
import rttfa from "./rttfa.ts";
import rttcu from "./rttcu.ts";
import blbe from "./blbe.ts";
import promo from "./promo.ts";
import parallel from "./parallel.ts";
import potd from "./potd.ts";
import reward from "./reward.ts";

/** Every tagged card, pack by pack. `yarn import-cards` adds a new pack here. */
export const allTaggedCards: TaggedCard[] = [
  ...rcore,
  ...dwl,
  ...ptc,
  ...tfa,
  ...nat,
  ...har,
  ...win,
  ...jac,
  ...ste,
  ...tcu,
  ...tde,
  ...tic,
  ...eote,
  ...tsk,
  ...fhv,
  ...tdc,
  ...and,
  ...car,
  ...mar,
  ...mig,
  ...tom,
  ...core2026,
  ...rtnotz,
  ...rtdwl,
  ...rtptc,
  ...rttfa,
  ...rttcu,
  ...parallel,
  ...promo,
  ...blbe,
  ...potd,
  ...reward,
];
