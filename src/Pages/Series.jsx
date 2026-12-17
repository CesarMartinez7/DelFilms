import { useParams } from "react-router-dom";
import Detail from "../Components/Detail";
export default function Series({ direct }) {
  const { id } = useParams();
  return <Detail key={id + direct} id={id} series direct={direct} />;
}
