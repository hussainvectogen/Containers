import type { ComponentType } from "react";
import type { Structure, StructureContainerProps } from "../../types";
import SimpleContainer from "./SimpleContainer";
import AmoebaContainer from "./AmoebaContainer";
import SteppedContainer from "./SteppedContainer";
import TabTickContainer from "./TabTickContainer";
import ChamferContainer from "./ChamferContainer";
import WaveContainer from "./WaveContainer";
import ScoopContainer from "./ScoopContainer";
import ShapedContainerBase from "./ShapedContainerBase";

export const STRUCTURE_COMPONENTS: Record<
  Structure,
  ComponentType<StructureContainerProps>
> = {
  simple: SimpleContainer,
  amoeba: AmoebaContainer,
  stepped: SteppedContainer,
  "tab-tick": TabTickContainer,
  chamfer: ChamferContainer,
  wave: WaveContainer,
  scoop: ScoopContainer,
};

export {
  SimpleContainer,
  AmoebaContainer,
  SteppedContainer,
  TabTickContainer,
  ChamferContainer,
  WaveContainer,
  ScoopContainer,
  ShapedContainerBase,
};
