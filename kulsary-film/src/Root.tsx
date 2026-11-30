import { MyComposition } from "./Composition";
import { MakarenkoComposition } from "./Makarenko";
import { CommentsComposition } from "./Comments";
import { BirthdayComposition } from "./Birthday";
import { HeartCityComposition } from "./HeartCity";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <MakarenkoComposition />
      <CommentsComposition />
      <BirthdayComposition />
      <HeartCityComposition />
    </>
  );
};
