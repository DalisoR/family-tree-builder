import React from "react";
import { Handle, Position } from "reactflow";
import { loadImage } from "../db/idb";

export default function PersonNode({ data }) {
  const { person, onSelect } = data;
  const [imgUrl, setImgUrl] = React.useState("");

  React.useEffect(() => {
    let revoked = false;
    async function run() {
      if (!person.photoKey) { setImgUrl(""); return; }
      const blob = await loadImage(person.photoKey);
      if (!blob) { setImgUrl(""); return; }
      const url = URL.createObjectURL(blob);
      if (!revoked) setImgUrl(url);
    }
    run();
    return () => {
      revoked = true;
      if (imgUrl) URL.revokeObjectURL(imgUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person.photoKey]);

  return (
    <div
      onClick={() => onSelect(person.id)}
      style={{
        width: 180,
        borderRadius: 14,
        border: "1px solid #ddd",
        padding: 10,
        background: "white",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        cursor: "pointer",
      }}
    >
      <Handle type="target" position={Position.Top} />
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 12,
            overflow: "hidden",
            background: "#f2f2f2",
            flex: "0 0 auto",
          }}
        >
          {imgUrl ? (
            <img src={imgUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: "#999" }}>
              📷
            </div>
          )}
        </div>

        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {person.name}
          </div>
          <div style={{ fontSize: 12, color: "#666" }}>
            {person.birthYear ? `b. ${person.birthYear}` : " "}
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
