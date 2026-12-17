import { useParams } from "react-router-dom";
import Detail from "../Components/Detail";
export default function Movie() {
  const { id } = useParams();
  return <Detail key={id} id={id} />;
}
