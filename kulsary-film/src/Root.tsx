import { MyComposition } from "./Composition";
import { MakarenkoComposition } from "./Makarenko";
import { CommentsComposition } from "./Comments";
import { BirthdayComposition } from "./Birthday";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MakarenkoComposition />
      <CommentsComposition />
      <BirthdayComposition />
    </>
  );
};
