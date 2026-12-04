'use client';

import type { ComponentType } from 'react';
import Cover from './Cover';
import WhyNow from './WhyNow';
import Problem from './Problem';
import Solution from './Solution';
import Value from './Value';
import Product from './Product';
import Market from './Market';
import BusinessModel from './BusinessModel';
import Revenue from './Revenue';
import BMC from './BMC';
import Competition from './Competition';
import Moat from './Moat';
import GTM from './GTM';
import Closing from './Closing';
import JoinSim from '@/components/sims/JoinSim';
import MatchSim from '@/components/sims/MatchSim';
import WorksheetSim from '@/components/sims/WorksheetSim';
import DeckSim from '@/components/sims/DeckSim';
import JudgeSim from '@/components/sims/JudgeSim';
import ConsoleSim from '@/components/sims/ConsoleSim';

/** lib/slides.ts 의 id 와 1:1 로 맞춥니다 */
export const SLIDE_COMPONENTS: Record<string, ComponentType> = {
  cover: Cover,
  'why-now': WhyNow,
  problem: Problem,
  solution: Solution,
  value: Value,
  product: Product,
  'sim-join': JoinSim,
  'sim-match': MatchSim,
  'sim-worksheet': WorksheetSim,
  'sim-deck': DeckSim,
  'sim-judge': JudgeSim,
  'sim-console': ConsoleSim,
  market: Market,
  bm: BusinessModel,
  revenue: Revenue,
  bmc: BMC,
  competition: Competition,
  moat: Moat,
  gtm: GTM,
  closing: Closing,
};
