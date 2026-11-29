import { MatterBody } from "@/components/Gravity";
import GravityToyBox from "@/components/GravityToyBox";
import AngryCodeIcon from "./icons/AngryCode";

const ToyBox = () => {
	return (
		<div className="relative overflow-hidden size-full z-0 flex items-center justify-center">
			<div className="absolute inset-0 flex items-center justify-center text-slate-200 pointer-events-none">
				There's nothing here ¯\_(ツ)_/¯
			</div>

			<div className="w-60 h-80">
				<GravityToyBox
					gravity={{ x: 0, y: 1 }}
					boxClassName="w-full h-full bg-background border rounded-2xl shadow-lg/30"
					className="pb-50"
				>
					<MatterBody
						matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
						isDraggable={false}
						x="20%"
						y="40%"
					>
						<img
							src="emmet-running.png"
							className="w-14 h-auto rounded-lg md:w-20 undraggable"
							alt="a lego figure running"
						/>
					</MatterBody>

					<MatterBody
						matterBodyOptions={{ friction: 0.5, restitution: 0.2 }}
						isDraggable={false}
						x="72%"
						y="10%"
					>
						<div className="rotate-12">
							<div className="p-1 text-tiny text-blue-900 bg-red-300 rounded-md">
								btw, this is an <br /> angry code monster
							</div>
							<img
								className="absolute h-8 rotate-60 -left-9 top-9 undraggable"
								src="curvy-arrow.svg"
								alt="curvy arrow"
							/>
							<AngryCodeIcon className="w-12 h-auto md:w-16 fill-blue-600" />
						</div>
					</MatterBody>
				</GravityToyBox>
			</div>
		</div>
	);
};

export default ToyBox;
