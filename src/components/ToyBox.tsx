import Gravity from "@/components/physics/Gravity";
import HangingToyBox from "@/components/physics/HangingToyBox";
import AngryCodeIcon from "./icons/AngryCode";

const ToyBox = () => {
	return (
		<div className="relative z-0 size-full">
			<HangingToyBox>
				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.7}
					isDraggable={false}
					x="30%"
					y="27%"
				>
					<img
						src="/emmet-running.webp"
						className="w-14 h-auto rounded-lg md:w-20 undraggable"
						alt="a lego figure running"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.9}
					isDraggable={false}
					x="70%"
					y="20%"
				>
					<img
						src="/lego-brick-creeper.webp"
						className="w-5 h-auto rounded-lg md:w-7 undraggable"
						alt="a lego brick"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="70%"
					y="24%"
				>
					<img
						src="/lego-brick-red.webp"
						className="w-14 h-auto rounded-lg md:w-16 undraggable"
						alt="a lego brick"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="20%"
					y="70%"
				>
					<img
						src="/lego-brick-red.webp"
						className="w-14 h-auto rounded-lg md:w-16 undraggable"
						alt="a lego brick"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="60%"
					y="40%"
				>
					<img
						src="/lego-plate-1.webp"
						className="w-5 h-auto rounded-lg md:w-6 undraggable"
						alt="a lego plate"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="90%"
					y="10%"
				>
					<img
						src="/lego-plate-2.webp"
						className="w-5 h-auto rounded-lg md:w-6 undraggable"
						alt="a lego plate"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="90%"
					y="10%"
				>
					<img
						src="/lego-plate-2.webp"
						className="w-5 h-auto rounded-lg md:w-6 undraggable"
						alt="a lego plate"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="5%"
					y="5%"
				>
					<img
						src="/lego-plate-2.webp"
						className="w-5 h-auto rounded-lg md:w-6 undraggable"
						alt="a lego plate"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="24%"
					y="85%"
				>
					<img
						src="/lego-plate-3.webp"
						className="w-4 h-auto rounded-lg md:w-5 undraggable"
						alt="a lego plate"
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

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="36%"
					y="90%"
				>
					<img
						src="/lego-plate-1.webp"
						className="w-5 h-auto rounded-lg md:w-6 undraggable rotate-90"
						alt="a lego plate"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="85%"
					y="62%"
				>
					<img
						src="/lego-plate-3.webp"
						className="w-4 h-auto rounded-lg md:w-5 undraggable rotate-45"
						alt="a lego plate"
					/>
				</Gravity.Item>

				<Gravity.Item
					matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
					hitbox={0.8}
					isDraggable={false}
					x="48%"
					y="10%"
				>
					<img
						src="/lego-plate-2.webp"
						className="w-5 h-auto rounded-lg md:w-6 undraggable -scale-y-100"
						alt="a lego plate"
					/>
				</Gravity.Item>
			</HangingToyBox>
		</div>
	);
};

export default ToyBox;
