import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {TomZivPromo, TOTAL_FRAMES} from './Video';
import {FPS, H, W} from './theme';
import {DeathCrossReel} from './death-cross/DeathCrossReel';
import {RH, RW, TOTAL as DC_TOTAL} from './death-cross/data';

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="TomZiv">
      <Composition id="TomZivPromo" component={TomZivPromo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
      <Still id="Thumbnail" component={TomZivPromo} width={W} height={H} />
    </Folder>
    <Folder name="NewsReels">
      <Composition id="DeathCrossReel" component={DeathCrossReel} durationInFrames={DC_TOTAL} fps={FPS} width={RW} height={RH} />
      <Still id="DeathCrossCover" component={DeathCrossReel} width={RW} height={RH} />
    </Folder>
  </>
);
