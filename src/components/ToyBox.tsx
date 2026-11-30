import Gravity from "@/components/physics/Gravity";
import HangingToyBox from "@/components/physics/HangingToyBox";
import AngryCodeIcon from "./icons/AngryCode";

const ToyBox = () => {
	return (
		<div className="relative z-0 size-full">
			<HangingToyBox>
				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.9}
					isDraggable={false}
					x="30%"
					y="20%"
				>
					<img
						src="/emmet-running.png"
						className="w-14 h-auto rounded-lg md:w-20 undraggable"
						alt="a lego figure running"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.7}
					isDraggable={false}
					x="72%"
					y="2%"
				>
					<div className="rotate-12">
						<div className="p-1 text-tiny text-blue-900 bg-red-300 rounded-md">
							btw, this is an <br /> angry code monster
						</div>
						<img
							className="absolute h-8 rotate-60 -left-9 top-9 undraggable"
							src="/curvy-arrow.svg"
							alt="curvy arrow"
						/>
						<AngryCodeIcon className="w-12 h-auto md:w-16 fill-blue-600" />
					</div>
				</Gravity.Item>
			</HangingToyBox>
		</div>
	);
};

export default ToyBox;
