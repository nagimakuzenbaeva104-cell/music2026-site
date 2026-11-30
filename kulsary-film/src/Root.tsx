import { MyComposition } from "./Composition";
import { MakarenkoComposition } from "./Makarenko";
import { CommentsComposition } from "./Comments";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MakarenkoComposition />
      <CommentsComposition />
    </>
  );
};
