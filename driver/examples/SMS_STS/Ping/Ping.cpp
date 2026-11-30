/*
Ping指令测试,测试总线上相应ID舵机是否就绪,广播指令只适用于总线只有一个舵机情况
*/

#include <iostream>
#include "SCServo.h"

SMS_STS sm_st;

int main(int argc, char **argv)
{
	if(argc<2){
        std::cout<<"argc error! usage: Ping <port> [servo_id=1] [baud=115200]"<<std::endl;
        return 0;
	}
	int pingId = argc>=3 ? atoi(argv[2]) : 1;
	int baud = argc>=4 ? atoi(argv[3]) : 115200;
	std::cout<<"serial:"<<argv[1]<<" id:"<<pingId<<" baud:"<<baud<<std::endl;
    if(!sm_st.begin(baud, argv[1])){
        std::cout<<"Failed to init sms/sts motor!"<<std::endl;
        return 0;
    }
	int ID = sm_st.Ping(pingId);
	if(ID!=-1){
		std::cout<<"ID:"<<ID<<std::endl;
	}else{
		std::cout<<"Ping servo ID error!"<<std::endl;
	}
	sm_st.end();
	return 1;
}
